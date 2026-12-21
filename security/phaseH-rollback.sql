-- Rollback for security/phaseH-storage-mime-and-anon-grants.sql.
-- Puts every setting back exactly as it was captured on 21 Dec 2026,
-- before phase H ran.

begin;

-- H1 back: gif and avif allowed again.
update storage.buckets
   set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
 where id = 'news-images';

-- H2 back: the original policy, with the unescaped dot.
drop policy if exists "visitors upload player photos" on storage.objects;
create policy "visitors upload player photos" on storage.objects
  for insert to anon
  with check (
    bucket_id = 'news-images'
    and name ~ '^player_[0-9]{10,16}.(jpg|jpeg|png|webp)$'
    and recent_player_uploads() < 40
    and recent_player_upload_bytes() < 209715200
  );

-- H3 back: ceilings count every object in the bucket again.
create or replace function public.recent_player_uploads()
returns integer
language sql
stable security definer
set search_path to 'public', 'storage'
as $function$
  select count(*)::int from storage.objects
  where bucket_id = 'news-images' and created_at > now() - interval '1 hour';
$function$;

create or replace function public.recent_player_upload_bytes()
returns bigint
language sql
stable security definer
set search_path to 'public', 'storage'
as $function$
  select coalesce(sum(coalesce((metadata->>'size')::bigint, 0)), 0)
  from storage.objects
  where bucket_id = 'news-images' and created_at > now() - interval '1 hour';
$function$;

-- H4 back: anon may insert any column again.
revoke insert (name, email, plan, message) on public.membership_submissions from anon;
grant insert on public.membership_submissions to anon;

-- H5 back: the original default privileges for objects created by postgres.
alter default privileges for role postgres in schema public grant all on tables to anon;
alter default privileges for role postgres in schema public grant all on sequences to anon;
alter default privileges for role postgres in schema public grant execute on functions to public;
alter default privileges for role postgres in schema public grant execute on functions to anon;

commit;
