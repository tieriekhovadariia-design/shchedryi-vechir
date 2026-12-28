-- База для сторінки «Привіт, Україно!». Виконати один раз у Supabase: SQL Editor → вставити → Run.
-- Відвідувач може лише додати привітання й читати схвалені. Схвалює Дарʼя: Table Editor → hello → галочка ok.

create table public.hello (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  o text not null check (o in ('cherkasy', 'chernihiv', 'chernivtsi', 'crimea', 'dnipropetrovsk', 'donetsk', 'ivano-frankivsk', 'kharkiv', 'kherson', 'khmelnytskyi', 'kirovohrad', 'kyiv', 'kyiv-city', 'luhansk', 'lviv', 'mykolaiv', 'odessa', 'poltava', 'rivne', 'sumy', 'ternopil', 'vinnytsia', 'volyn', 'zakarpattia', 'zaporizhia', 'zhytomyr')),
  c text check (char_length(c) <= 40),
  t text not null check (char_length(t) between 5 and 140 and t !~* '(https?:|www\.|@|[a-z0-9-]+\.[a-z]{2,})' and regexp_replace(t, '[\s()+-]', '', 'g') !~ '[0-9]{7,}'),
  ok boolean not null default false
);
create index hello_ok on public.hello (id desc) where ok;

alter table public.hello enable row level security;
revoke all on public.hello from anon, authenticated;
grant select (id, o, c, t) on public.hello to anon;
grant insert (o, c, t) on public.hello to anon;
create policy "читати схвалені" on public.hello for select to anon using (ok);
-- Після 31 січня 2027 (за Києвом) нові привітання не приймаються
create policy "додавати на перевірку" on public.hello for insert to anon with check (not ok and now() < '2027-02-01 00:00+02');

-- Захист від засипання: з однієї мережі до 5 листівок на годину, разом до 60 на хвилину.
-- Замість адреси зберігається її відбиток, приблизно годину: старі стирає розклад унизу файлу.
create table public.hello_limit (h text not null, at timestamptz not null default now());
alter table public.hello_limit enable row level security;
revoke all on public.hello_limit from anon, authenticated;

create function public.hello_guard() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  hd json := nullif(current_setting('request.headers', true), '')::json;
  me text := md5(coalesce(hd ->> 'cf-connecting-ip', split_part(coalesce(hd ->> 'x-forwarded-for', ''), ',', 1)) || current_date::text);
begin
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
