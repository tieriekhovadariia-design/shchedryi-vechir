-- База для сторінки «Привіт, Україно!». Виконати один раз у Supabase: SQL Editor → вставити → Run.
-- Відвідувач може лише додати привітання й читати видимі. Видиме: старше за 5 хвилин і без позначки фільтра hold, або з галочкою ok.

create table public.hello (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  o text not null check (o in ('cherkasy', 'chernihiv', 'chernivtsi', 'crimea', 'dnipropetrovsk', 'donetsk', 'ivano-frankivsk', 'kharkiv', 'kherson', 'khmelnytskyi', 'kirovohrad', 'kyiv', 'kyiv-city', 'luhansk', 'lviv', 'mykolaiv', 'odessa', 'poltava', 'rivne', 'sumy', 'ternopil', 'vinnytsia', 'volyn', 'zakarpattia', 'zaporizhia', 'zhytomyr')),
  c text check (char_length(c) <= 40),
  t text not null check (char_length(t) between 5 and 140 and t !~* '(https?:|www\.|@|[a-z0-9-]+\.[a-z]{2,})' and regexp_replace(t, '[\s()+-]', '', 'g') !~ '[0-9]{7,}'),
  ok boolean not null default false,
  hold boolean not null default false -- фільтр засумнівався, чекає на галочку ok
);

alter table public.hello enable row level security;
revoke all on public.hello from anon, authenticated;
grant select (id, o, c, t) on public.hello to anon;
grant insert (o, c, t) on public.hello to anon;
create policy "читати схвалені" on public.hello for select to anon using (ok or (not hold and created_at < now() - interval '5 minutes'));
-- Після 31 січня 2027 (за Києвом) нові привітання не приймаються
create policy "додавати на перевірку" on public.hello for insert to anon with check (not ok and now() < '2027-02-01 00:00+02');

-- Захист від засипання: з однієї мережі до 5 листівок на годину, разом до 60 на хвилину.
-- Замість адреси зберігається її відбиток, приблизно годину: старі стирає розклад унизу файлу.
create table public.hello_limit (h text not null, at timestamptz not null default now());
alter table public.hello_limit enable row level security;
revoke all on public.hello_limit from anon, authenticated;

-- Слова-стопи вписати окремо в таблицю hello_stop, у репозиторій їх не класти: він відкритий.
-- w: початок слова малими літерами, можна й регулярний вираз. Зламаний вираз база не прийме
create table if not exists public.hello_stop (w text primary key check (char_length(w) > 1 and ('' ~ w) is not null));
alter table public.hello_stop enable row level security;
revoke all on public.hello_stop from anon, authenticated;

-- Чи є в тексті щось сумнівне. Дивимося на текст як є і на той самий текст без хитрощів: латинські літери замість українських, повтори, крапки між літерами.
-- Емодзі впритул між словами («УКРАЇНЦІ❤️Миру») рахуємо за пробіл, якщо з кожного боку щонайменше три літери або коротке слово («та», «і», «в»). Для стоп-слів дивимося ще й на текст, склеєний без емодзі. Інакше символ усередині слова затримує текст.
-- Літери з наголосом («Сумáх») читаємо як звичайні
-- Роки 1991 і 2000–2099 дозволені, навіть упритул до літер («2027році»); інші числа від трьох цифр затримують текст
create or replace function public.hello_bad(x text) returns boolean language sql stable set search_path = '' as $$
  with a as (select translate(lower(x), 'áéíóúý' || chr(769), 'аеіоиу') r), b as (select r, translate(r, 'aeopcxiykmthb036', 'аеорсхіукмтнвозб') z from a),
  c as (select r, regexp_replace(regexp_replace(z, '(?<=\m[а-яіїєґё])[^а-яіїєґё]+(?=[а-яіїєґё]\M)', '', 'g'), '(.)\1+', '\1', 'g') z, z y, regexp_replace(z, '(?<=[а-яіїєґё])[^\u0001-\u04FF]+(?=[а-яіїєґё])', '', 'g') j from b)
  select regexp_replace(r, '([а-яіїєґё]{3}|\m(?:та|і|й|в|у|з|на|до|не|а))[^\u0001-\u04FF]+(?=[а-яіїєґё]{3}|(?:та|і|й|в|у|з|на|до|не|а)\M)', '\1 ', 'g') ~ '[а-яіїєґё][^а-яіїєґё\s''’ʼ,.!?:;()«»„“”"…—–/-]+[а-яіїєґё]' or regexp_replace(r, '(?<![0-9])(?:1991|20[0-9]{2})(?![0-9])', '', 'g') ~ '[0-9]{3,}'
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
revoke execute on function public.hello_guard() from public, anon, authenticated;
create trigger hello_guard before insert on public.hello for each row execute function public.hello_guard();

-- Відбитки IP, старші за годину, стираються щодесять хвилин, навіть якщо ніхто нічого не надсилає
create extension if not exists pg_cron;
select cron.schedule('hello-limit-clean', '*/10 * * * *', $$delete from public.hello_limit where at < now() - interval '1 hour'$$);
