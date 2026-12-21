-- Rollback for phaseI-rate-limits.sql.
-- Puts verify_certificate back exactly as it was before phase I, drops the
-- contact gate, and drops both bookkeeping tables. No certificate or
-- submission data is touched.

drop function if exists public.contact_form_allow();
drop table if exists public.contact_attempts;
drop table if exists public.verify_attempts;

create or replace function public.verify_certificate(p_certificate_id text)
returns table(certificate_id text, holder_name text, belt text, issue_date date, trainer text, status text)
language sql
stable security definer
set search_path to 'public'
as $function$
  select c.certificate_id, c.holder_name, c.belt, c.issue_date, c.trainer, c.status
  from public.certificates c
  where c.certificate_id = btrim(coalesce(p_certificate_id, ''))
  limit 1;
$function$;

grant execute on function public.verify_certificate(text) to anon, authenticated, service_role;
