-- ============================================================
-- RMA Phase G - player profile edit tokens + anonymous upload limits
-- Admin = eng.tarek.sayed@gmail.com
-- Order: STEP 1 (additive) -> deploy the site code -> STEP 2 (close the old paths)
-- Nothing is deleted. The old functions stay in the database and only lose
-- their EXECUTE grant, so this can be put back with phaseG-rollback.sql.
-- ============================================================

-- ---------- STEP 1: additive, safe to run before the new code is live ----------

-- 1a. Per-player edit token. The edit link carries this instead of the row id,
--     so holding a leaked UUID no longer lets anyone read or rewrite a profile.
alter table public.player_submissions add column if not exists edit_token uuid;
update public.player_submissions set edit_token = gen_random_uuid() where edit_token is null;
alter table public.player_submissions alter column edit_token set default gen_random_uuid();
alter table public.player_submissions alter column edit_token set not null;
create unique index if not exists player_submissions_edit_token_key
  on public.player_submissions (edit_token);
-- anon holds a column-level SELECT grant that does not include edit_token, so
-- the token stays unreadable to visitors.

-- 1b. What landed in the bucket in the last hour. Used by the upload policy below
--     as a ceiling on anonymous uploads: a count and a byte total, so a script
--     cannot use the bucket as free hosting.
create or replace function public.recent_player_uploads()
returns integer
language sql security definer set search_path = public, storage stable as $$
  select count(*)::int from storage.objects
  where bucket_id = 'news-images' and created_at > now() - interval '1 hour';
$$;
revoke all on function public.recent_player_uploads() from public;
grant execute on function public.recent_player_uploads() to anon, authenticated;

create or replace function public.recent_player_upload_bytes()
returns bigint
language sql security definer set search_path = public, storage stable as $$
  select coalesce(sum(coalesce((metadata->>'size')::bigint, 0)), 0)
  from storage.objects
  where bucket_id = 'news-images' and created_at > now() - interval '1 hour';
$$;
revoke all on function public.recent_player_upload_bytes() from public;
grant execute on function public.recent_player_upload_bytes() to anon, authenticated;

-- 1c. Token-scoped player functions. Same validation as before; the difference is
--     that the row is found by its secret token, never by its id.
create or replace function public.player_edit_get(p_token uuid)
returns table(name text, belt_color text, date_obtained text, image text, promotions jsonb)
language sql security definer set search_path = public as $$
  select name, belt_color, date_obtained, image, promotions
  from public.player_submissions where edit_token = p_token;
$$;

create or replace function public.player_edit_save(
  p_token uuid, p_name text, p_belt text, p_date text, p_image text, p_promos jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_old jsonb; v_new jsonb := '[]'::jsonb; e jsonb; o jsonb; v_flag boolean; v_found boolean;
begin
  select promotions into v_old from public.player_submissions where edit_token = p_token;
  if not found then raise exception 'not found'; end if;
  if p_name is null or char_length(btrim(p_name)) not between 1 and 100 then raise exception 'invalid name'; end if;
  if p_belt is null or char_length(btrim(p_belt)) not between 1 and 40 then raise exception 'invalid belt'; end if;
  if char_length(coalesce(p_date,'')) > 30 then raise exception 'invalid date'; end if;
  if coalesce(p_image,'') <> '' and p_image not like 'https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/%' then raise exception 'invalid image'; end if;
  if p_promos is not null and jsonb_typeof(p_promos) = 'array' then
    if jsonb_array_length(p_promos) > 40 then raise exception 'too many promotions'; end if;
    for e in select * from jsonb_array_elements(p_promos) loop
      v_found := false; v_flag := false;
      for o in select * from jsonb_array_elements(coalesce(v_old,'[]'::jsonb)) loop
        if o->>'belt' = e->>'belt' and coalesce(o->>'date','') = coalesce(e->>'date','') then
          v_found := true;
          v_flag := coalesce((o->>'approved')::boolean, true);   -- keep the admin's decision
          exit;
        end if;
      end loop;
      v_new := v_new || jsonb_build_array(jsonb_build_object('belt', left(e->>'belt',40), 'date', left(coalesce(e->>'date',''),30), 'approved', case when v_found then v_flag else false end));
    end loop;
  end if;
  update public.player_submissions set name = btrim(p_name), belt_color = p_belt, date_obtained = coalesce(p_date,''),
         image = coalesce(p_image,''), promotions = v_new where edit_token = p_token;
  return true;
end $$;

create or replace function public.player_submit(
  p_name text, p_image text, p_belt text, p_date text, p_promos jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_token uuid; v_promos jsonb := '[]'::jsonb; e jsonb;
begin
  if p_name is null or char_length(btrim(p_name)) not between 1 and 100 then raise exception 'invalid name'; end if;
  if p_belt is null or char_length(btrim(p_belt)) not between 1 and 40 then raise exception 'invalid belt'; end if;
  if char_length(coalesce(p_date,'')) > 30 then raise exception 'invalid date'; end if;
  if coalesce(p_image,'') <> '' and p_image not like 'https://bqedictvigmpxscbjboq.supabase.co/storage/v1/object/public/news-images/%' then raise exception 'invalid image'; end if;
  if (select count(*) from public.player_submissions where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'too many submissions, try again later';
  end if;
  if p_promos is not null and jsonb_typeof(p_promos) = 'array' then
    if jsonb_array_length(p_promos) > 40 then raise exception 'too many promotions'; end if;
    for e in select * from jsonb_array_elements(p_promos) loop
      v_promos := v_promos || jsonb_build_array(jsonb_build_object('belt', left(e->>'belt',40), 'date', left(coalesce(e->>'date',''),30)));
    end loop;
  end if;
  insert into public.player_submissions(name, image, belt_color, date_obtained, promotions)
  values (btrim(p_name), coalesce(p_image,''), p_belt, coalesce(p_date,''), v_promos)
  returning id, edit_token into v_id, v_token;
  return jsonb_build_object('id', v_id, 'token', v_token);
end $$;

revoke all on function public.player_edit_get(uuid) from public;
revoke all on function public.player_edit_save(uuid,text,text,text,text,jsonb) from public;
revoke all on function public.player_submit(text,text,text,text,jsonb) from public;
grant execute on function public.player_edit_get(uuid) to anon, authenticated;
grant execute on function public.player_edit_save(uuid,text,text,text,text,jsonb) to anon, authenticated;
grant execute on function public.player_submit(text,text,text,text,jsonb) to anon, authenticated;

-- 1d. Anonymous uploads: still allowed for player photos, but bounded. The name
--     pattern is unchanged; on top of it, the bucket takes at most 40 anonymous
--     objects and 200 MB per rolling hour, so an infinite upload script hits a wall.
--     The content type cannot be checked here: storage-api fills metadata (mimetype,
--     size) only after the object is written, so a WITH CHECK on metadata rejects
--     every upload. The bucket keeps its wider mime list for the admin panel.
drop policy if exists "visitors upload player photos" on storage.objects;
create policy "visitors upload player photos" on storage.objects for insert to anon
  with check (
    bucket_id = 'news-images'
    and name ~ '^player_[0-9]{10,16}\.(jpg|jpeg|png|webp)$'
    and public.recent_player_uploads() < 40
    and public.recent_player_upload_bytes() < 209715200
  );

-- ---------- STEP 2: only after the new site code is live ----------
-- Closes the UUID-only path. Reversible with phaseG-rollback.sql.
revoke all on function public.get_player_for_edit(uuid) from anon, authenticated;
revoke all on function public.update_player_public(uuid,text,text,text,text,jsonb) from anon, authenticated;
revoke all on function public.create_player_submission(text,text,text,text,jsonb) from anon, authenticated;
