-- Phase H: close what the full anonymous-surface sweep found.
--
-- Run in the SQL editor of project bqedictvigmpxscbjboq, as postgres.
-- Nothing here deletes or rewrites a row of his data. Every statement is
-- reversible with security/phaseH-rollback.sql.
--
-- Findings this closes:
--   H1  The bucket accepted image/gif and image/avif, so a visitor could
--       upload a gif (or avif) under a player_<digits>.jpg name and have it
--       served back as a real gif. That was the last open upload hole.
--   H2  The visitor upload policy matched the extension with an unescaped
--       dot, so "player_1234567890xjpg" passed the name test.
--   H3  The visitor upload ceilings counted the admin's own uploads too, so
--       an admin upload burst could block a real player's photo.
--   H4  Anonymous visitors could choose the primary key and created_at of a
--       membership request (a duplicate-key oracle on his inbox rows, and
--       backdated rows).
--   H5  New tables, sequences and functions created by postgres inherited
--       full access for anon and PUBLIC. That is how the last two
--       IDOR-class bugs became reachable: a new SECURITY DEFINER function
--       was executable by visitors the moment it was created. From now on
--       new objects are closed by default and a grant has to be deliberate.

begin;

-- H1. Drop image/gif and image/avif from the bucket's allowlist.
-- Approved by Tarek on 21 Dec 2026, knowing it also blocks admin uploads
-- of those two formats. Existing objects keep serving; only new writes are
-- affected.
update storage.buckets
   set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'news-images';

-- H2. Same policy, literal dot, same ceilings.
drop policy if exists "visitors upload player photos" on storage.objects;
create policy "visitors upload player photos" on storage.objects
  for insert to anon
  with check (
    bucket_id = 'news-images'
    and name ~ '^player_[0-9]{10,16}\.(jpg|jpeg|png|webp)$'
    and recent_player_uploads() < 40
    and recent_player_upload_bytes() < 209715200
  );

-- H3. Count only visitor uploads (player_<digits>) against the ceilings.
create or replace function public.recent_player_uploads()
returns integer
language sql
stable security definer
set search_path to 'public', 'storage'
as $function$
  select count(*)::int
  from storage.objects
  where bucket_id = 'news-images'
    and name like 'player\_%'
    and created_at > now() - interval '1 hour';
$function$;

create or replace function public.recent_player_upload_bytes()
returns bigint
language sql
stable security definer
set search_path to 'public', 'storage'
as $function$
  select coalesce(sum(coalesce((metadata->>'size')::bigint, 0)), 0)
  from storage.objects
  where bucket_id = 'news-images'
    and name like 'player\_%'
    and created_at > now() - interval '1 hour';
$function$;

-- H4. A membership request may only carry the four fields the form sends.
revoke insert on public.membership_submissions from anon;
grant insert (name, email, plan, message) on public.membership_submissions to anon;

-- H5. Fail closed for objects created from now on. Existing tables,
-- sequences and functions are untouched: anon keeps exactly the grants
-- listed above, and the authenticated admin role keeps its defaults.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on sequences from anon;
alter default privileges for role postgres in schema public revoke execute on functions from public;
alter default privileges for role postgres in schema public revoke execute on functions from anon;

commit;
