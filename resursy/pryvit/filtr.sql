-- Автоматична поява привітань (28.12.2026). Виконано в Supabase один раз, у baza.sql те саме для нової бази.
-- Привітання видно всім за 15 хвилин. Якщо фільтр засумнівався (hold), воно чекає на галочку ok.
-- Слів-стопів тут немає навмисно: репозиторій відкритий. Вони лише в базі, таблиця hello_stop.
alter table public.hello add column if not exists hold boolean not null default false;

-- w: початок слова малими літерами, можна й регулярний вираз. Зламаний вираз база не прийме
create table if not exists public.hello_stop (w text primary key check (char_length(w) > 1 and ('' ~ w) is not null));
alter table public.hello_stop enable row level security;
revoke all on public.hello_stop from anon, authenticated;

-- Чи є в тексті щось сумнівне. Дивимося на текст як є і на той самий текст без хитрощів: латинські літери замість українських, повтори, крапки між літерами.
-- Емодзі впритул між словами («УКРАЇНЦІ❤️Миру») рахуємо за пробіл, якщо з кожного боку щонайменше три літери або коротке слово («та», «і», «в»). Для стоп-слів дивимося ще й на текст, склеєний без емодзі. Інакше символ усередині слова затримує текст.
-- Літери з наголосом («Сумáх») читаємо як звичайні
create or replace function public.hello_bad(x text) returns boolean language sql stable set search_path = '' as $$
  with a as (select translate(lower(x), 'áéíóúý' || chr(769), 'аеіоиу') r), b as (select r, translate(r, 'aeopcxiykmthb036', 'аеорсхіукмтнвозб') z from a),
  c as (select r, regexp_replace(regexp_replace(z, '(?<=\m[а-яіїєґё])[^а-яіїєґё]+(?=[а-яіїєґё]\M)', '', 'g'), '(.)\1+', '\1', 'g') z, z y, regexp_replace(z, '(?<=[а-яіїєґё])[^\u0001-\u04FF]+(?=[а-яіїєґё])', '', 'g') j from b)
  select regexp_replace(r, '([а-яіїєґё]{3}|\m(?:та|і|й|в|у|з|на|до|не|а))[^\u0001-\u04FF]+(?=[а-яіїєґё]{3}|(?:та|і|й|в|у|з|на|до|не|а)\M)', '\1 ', 'g') ~ '[а-яіїєґё][^а-яіїєґё\s''’ʼ,.!?:;()«»„“”"…—–/-]+[а-яіїєґё]' or regexp_replace(r, '\m202[67]\M', '', 'g') ~ '[0-9]{3,}'
    or exists (select 1 from public.hello_stop s where r ~ ('\m(?:' || s.w || ')') or y ~ ('\m(?:' || s.w || ')') or z ~ ('\m(?:' || s.w || ')') or j ~ ('\m(?:' || s.w || ')')) from c
$$;
revoke execute on function public.hello_bad(text) from public, anon, authenticated;

create or replace function public.hello_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  hd json := nullif(current_setting('request.headers', true), '')::json;
  me text := md5(coalesce(hd ->> 'cf-connecting-ip', split_part(coalesce(hd ->> 'x-forwarded-for', ''), ',', 1)) || current_date::text);
begin
  new.hold := public.hello_bad(new.t) or coalesce(public.hello_bad(new.c) or new.c !~ '^[А-ЯІЇЄҐа-яіїєґ’''ʼ -]+$', false);
  if hd is null then return new; end if; -- рядок додано вручну в панелі Supabase
  delete from public.hello_limit where at < now() - interval '1 hour';
  if (select count(*) from public.hello_limit where h = me) >= 5 or (select count(*) from public.hello_limit where at > now() - interval '1 minute') >= 60 then
    raise sqlstate 'PT429' using message = 'забагато листівок';
  end if;
  insert into public.hello_limit (h) values (me);
  return new;
end $$;

drop policy if exists "читати схвалені" on public.hello;
create policy "читати схвалені" on public.hello for select to anon using (ok or (not hold and created_at < now() - interval '15 minutes'));
