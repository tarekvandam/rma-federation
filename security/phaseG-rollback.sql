-- ============================================================
-- RMA Phase G rollback - puts the old behaviour back exactly.
-- The edit_token column is left in place: it is inert once the old
-- functions are used again, and dropping it would throw away data.
-- ============================================================

-- Old anonymous upload policy (name pattern only).
drop policy if exists "visitors upload player photos" on storage.objects;
create policy "visitors upload player photos" on storage.objects for insert to anon
  with check (bucket_id = 'news-images' and name ~ '^player_[0-9]{10,16}\.(jpg|jpeg|png|webp)$');

-- Old UUID-only player functions, callable again by visitors.
grant execute on function public.get_player_for_edit(uuid) to anon, authenticated;
grant execute on function public.update_player_public(uuid,text,text,text,text,jsonb) to anon, authenticated;
grant execute on function public.create_player_submission(text,text,text,text,jsonb) to anon, authenticated;
