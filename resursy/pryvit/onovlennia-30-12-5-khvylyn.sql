-- 30.12: привітання видно всім за 5 хвилин замість 15 (вирішила Дарʼя). Затримані фільтром і далі чекають на ok.
alter policy "читати схвалені" on public.hello using (ok or (not hold and created_at < now() - interval '5 minutes'));
