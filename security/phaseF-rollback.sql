-- Phase F rollback: put /verify back on the table and remove the lookup function.
-- Use this only if the site has to go back to reading public.certificates
-- directly. Nothing here deletes data.

grant select on public.certificates to anon;

drop function if exists public.verify_certificate(text);
