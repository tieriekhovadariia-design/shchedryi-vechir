-- Оновлення вже створеної бази «Привіт, Україно!». Виконати один раз у Supabase: SQL Editor → вставити → Run.
-- Для нової бази не потрібне: те саме вже є в baza.sql. Привітання цей код не чіпає.
begin;
create extension if not exists pg_cron;

-- Відбитки IP, старші за годину: щодесять хвилин
select cron.schedule('hello-limit-clean', '*/10 * * * *', $$delete from public.hello_limit where at < now() - interval '1 hour'$$);

-- Після 31 січня 2027 (за Києвом) нові привітання не приймаються
drop policy if exists "додавати на перевірку" on public.hello;
create policy "додавати на перевірку" on public.hello for insert to anon with check (not ok and now() < '2027-02-01 00:00+02');
commit;

-- Перевірка, запускати окремо хвилин за 15: status має бути succeeded
-- select status, start_time from cron.job_run_details order by start_time desc limit 5;
