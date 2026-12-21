-- Phase I: per-minute ceilings on the two public endpoints that cost
-- something when someone hammers them.
--
-- Run in the SQL editor of project bqedictvigmpxscbjboq, as postgres.
-- Nothing here deletes or rewrites data. The only new objects are two small
-- bookkeeping tables. verify_certificate keeps its signature and its
-- columns, so the site's callers do not change shape.
--
-- Why here and not in the Next.js app: /verify talks to Supabase directly
-- with the public anon key, so anyone can call verify_certificate from
-- anywhere. A limit in a Next.js route would be bypassed by calling the RPC
-- itself. The function is the only door, so the ceiling lives in it.
--
-- Limits:
--   verify_certificate  10 lookups per minute from one IP, 120 per minute
--                       site-wide. A visitor checking one certificate, even
--                       a few times, never comes close.
--   contact_form_allow   5 messages per hour from one IP. The contact form
--                       sends real email through EmailJS, so this is what
--                       stops it being an open relay.

create table if not exists public.verify_attempts (
  id bigint generated always as identity primary key,
  ip text not null,
  created_at timestamptz not null default now()
);

create index if not exists verify_attempts_ip_time_idx
  on public.verify_attempts (ip, created_at desc);
create index if not exists verify_attempts_time_idx
  on public.verify_attempts (created_at desc);

alter table public.verify_attempts enable row level security;
revoke all on table public.verify_attempts from anon, authenticated;
revoke all on sequence public.verify_attempts_id_seq from anon, authenticated;

create or replace function public.verify_certificate(p_certificate_id text)
returns table(certificate_id text, holder_name text, belt text, issue_date date, trainer text, status text)
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_headers jsonb;
  v_xff text;
  v_parts text[];
  v_ip text;
  v_ip_hits integer;
  v_all_hits integer;
begin
  -- The client address as the Supabase proxy saw it. The last entry of
  -- x-forwarded-for is the hop the proxy itself recorded, so a caller who
  -- sends their own header cannot pick a fresh identity on every request.
  v_headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  v_xff := coalesce(v_headers ->> 'x-forwarded-for', '');
  v_parts := regexp_split_to_array(v_xff, '\s*,\s*');
  if array_length(v_parts, 1) is not null then
    v_ip := nullif(btrim(v_parts[array_length(v_parts, 1)]), '');
  end if;
  v_ip := coalesce(v_ip, nullif(btrim(coalesce(v_headers ->> 'x-real-ip', '')), ''), 'unknown');

  select count(*) into v_ip_hits
  from public.verify_attempts a
  where a.ip = v_ip and a.created_at > now() - interval '1 minute';

  if v_ip_hits >= 10 then
    raise exception 'rate_limited' using errcode = 'P0001', hint = 'Wait a minute and try again.';
  end if;

  select count(*) into v_all_hits
  from public.verify_attempts
  where created_at > now() - interval '1 minute';

  if v_all_hits >= 120 then
    raise exception 'rate_limited' using errcode = 'P0001', hint = 'Wait a minute and try again.';
  end if;

  insert into public.verify_attempts (ip) values (v_ip);

  -- Housekeeping: this table only needs the last minute. Trimmed now and
  -- then so it never grows without bound.
  if random() < 0.02 then
    delete from public.verify_attempts where created_at < now() - interval '1 day';
  end if;

  return query
    select c.certificate_id, c.holder_name, c.belt, c.issue_date, c.trainer, c.status
    from public.certificates c
    where c.certificate_id = btrim(coalesce(p_certificate_id, ''))
    limit 1;
end;
$function$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated, service_role;


create table if not exists public.contact_attempts (
  id bigint generated always as identity primary key,
  ip text not null,
  created_at timestamptz not null default now()
);

create index if not exists contact_attempts_ip_time_idx
  on public.contact_attempts (ip, created_at desc);

alter table public.contact_attempts enable row level security;
revoke all on table public.contact_attempts from anon, authenticated;
revoke all on sequence public.contact_attempts_id_seq from anon, authenticated;

-- Called by the site's own /api/contact route before it sends anything.
-- Returns true when this caller may send, and records the attempt.
create or replace function public.contact_form_allow()
returns boolean
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_headers jsonb;
  v_xff text;
  v_parts text[];
  v_ip text;
  v_hits integer;
begin
  v_headers := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  v_xff := coalesce(v_headers ->> 'x-forwarded-for', '');
  v_parts := regexp_split_to_array(v_xff, '\s*,\s*');
  if array_length(v_parts, 1) is not null then
    v_ip := nullif(btrim(v_parts[array_length(v_parts, 1)]), '');
  end if;
  v_ip := coalesce(v_ip, nullif(btrim(coalesce(v_headers ->> 'x-real-ip', '')), ''), 'unknown');

  select count(*) into v_hits
  from public.contact_attempts a
  where a.ip = v_ip and a.created_at > now() - interval '1 hour';

  if v_hits >= 5 then
    return false;
  end if;

  insert into public.contact_attempts (ip) values (v_ip);

  if random() < 0.02 then
    delete from public.contact_attempts where created_at < now() - interval '1 day';
  end if;

  return true;
end;
$function$;

revoke all on function public.contact_form_allow() from public;
grant execute on function public.contact_form_allow() to anon, authenticated, service_role;
