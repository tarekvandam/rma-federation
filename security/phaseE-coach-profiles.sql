-- Phase E: coach profile pages.
-- Adds the fields the admin needs to give every coach a page of their own:
-- a stable slug (the page address), a role/title, a short bio (EN + AR),
-- a list of certificates, and free-form detail rows (label / value).
-- Everything is additive: existing rows keep working and simply start empty.

alter table public.course_coaches
  add column if not exists slug         text,
  add column if not exists title        text  not null default '',
  add column if not exists bio          text  not null default '',
  add column if not exists bio_ar       text  not null default '',
  add column if not exists certificates jsonb not null default '[]'::jsonb,
  add column if not exists details      jsonb not null default '[]'::jsonb;

-- Give every existing coach an address: name + id (the id keeps it unique and
-- stable, so two coaches with the same name never collide).
update public.course_coaches
set slug = coalesce(
             nullif(trim(both '-' from regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')), ''),
             'coach'
           ) || '-' || id
where slug is null or btrim(slug) = '';

create unique index if not exists course_coaches_slug_key
  on public.course_coaches (slug);

-- Reads stay public (the public page needs them); writes stay admin-only,
-- which the existing "admin write" policy on this table already covers.
