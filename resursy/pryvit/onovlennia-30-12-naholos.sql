-- Виправлення фільтра (30.12.2026): літери з наголосом («Сумáх») більше не затримують привітання.
-- Уже виконано в Supabase. Для нової бази не потрібне: те саме вже є в baza.sql.
create or replace function public.hello_bad(x text) returns boolean language sql stable set search_path = '' as $$
  with a as (select translate(lower(x), 'áéíóúý' || chr(769), 'аеіоиу') r), b as (select r, translate(r, 'aeopcxiykmthb036', 'аеорсхіукмтнвозб') z from a),
  c as (select r, regexp_replace(regexp_replace(z, '(?<=\m[а-яіїєґё])[^а-яіїєґё]+(?=[а-яіїєґё]\M)', '', 'g'), '(.)\1+', '\1', 'g') z, z y from b)
  select regexp_replace(r, '([а-яіїєґё]{3})[^\u0001-\u04FF]+(?=[а-яіїєґё]{3})', '\1 ', 'g') ~ '[а-яіїєґё][^а-яіїєґё\s''’ʼ,.!?:;()«»„“”"…—–/-]+[а-яіїєґё]' or regexp_replace(r, '\m202[67]\M', '', 'g') ~ '[0-9]{3,}'
    or exists (select 1 from public.hello_stop s where r ~ ('\m(?:' || s.w || ')') or y ~ ('\m(?:' || s.w || ')') or z ~ ('\m(?:' || s.w || ')')) from c
$$;
