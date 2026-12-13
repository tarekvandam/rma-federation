-- Phase F: /verify looks up one certificate instead of reading the whole table.
-- Order matters: STEP 1 (function) -> deploy the site code -> STEP 2 (revoke).
-- STEP 1 is additive and changes nothing by itself.

-- ---------- STEP 1: single-row lookup ----------
create or replace function public.verify_certificate(p_certificate_id text)
returns table (
  certificate_id text,
  holder_name text,
  belt text,
  issue_date date,
  trainer text,
  status text
)
language sql
security definer
set search_path = public
stable
as $fn$
  select c.certificate_id, c.holder_name, c.belt, c.issue_date, c.trainer, c.status
  from public.certificates c
  where c.certificate_id = btrim(coalesce(p_certificate_id, ''))
  limit 1;
$fn$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- ---------- STEP 2: visitors no longer read the certificates table ----------
-- The admin pages read and write it with a logged-in session, which keeps its
-- own grants. Run this only after the site code that calls the function above
-- is live, otherwise /verify stops working.
-- Before this change anon held SELECT on every column of public.certificates.
revoke select on public.certificates from anon;
