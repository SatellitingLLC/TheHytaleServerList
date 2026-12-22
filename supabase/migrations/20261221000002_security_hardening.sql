-- CS1 security, database integrity and API hardening.
-- Additive migration: keeps the original schema migrations untouched.

-- ---------------------------------------------------------------------------
-- 1. Server API key confidentiality
-- ---------------------------------------------------------------------------

create table if not exists public.server_api_keys (
  server_id uuid primary key references public.servers(id) on delete cascade,
  api_key uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);

alter table public.server_api_keys enable row level security;

drop policy if exists "Admins can view server API keys" on public.server_api_keys;
create policy "Admins can view server API keys" on public.server_api_keys
  for select to authenticated
  using (public.is_admin());

revoke all on table public.server_api_keys from public, anon, authenticated;
grant select on table public.server_api_keys to authenticated;
grant all on table public.server_api_keys to service_role;

-- Every new server receives a fresh key automatically.
create or replace function public.create_server_api_key()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.server_api_keys (server_id)
  values (new.id)
  on conflict (server_id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_server_api_key() from public, anon, authenticated;

drop trigger if exists servers_create_api_key on public.servers;
create trigger servers_create_api_key
  after insert on public.servers
  for each row execute function public.create_server_api_key();

-- Rotate keys for existing servers. Old exposed keys are intentionally not
-- preserved; the legacy api_key column is removed afterwards.
insert into public.server_api_keys (server_id, api_key)
select id, gen_random_uuid()
from public.servers
on conflict (server_id) do nothing;

alter table public.servers drop column if exists api_key;

-- ---------------------------------------------------------------------------
-- 2. Trusted, atomic voting + UTC monthly window
-- ---------------------------------------------------------------------------

create or replace function public.cast_vote(p_server_id uuid, p_voter_name text, p_ip_hash text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_server public.servers%rowtype;
  v_last timestamptz;
  v_name text;
begin
  v_name := btrim(coalesce(p_voter_name, ''));
  if v_name !~ '^[A-Za-z0-9_]{2,32}$' then
    return jsonb_build_object('ok', false, 'message', 'Please enter a valid Hytale username (2–32 letters, numbers or underscores).');
  end if;
  if p_ip_hash is null or char_length(p_ip_hash) < 8 then
    return jsonb_build_object('ok', false, 'message', 'Could not verify your request. Please refresh and try again.');
  end if;

  select * into v_server from public.servers where id = p_server_id and published = true;
  if not found then
    return jsonb_build_object('ok', false, 'message', 'That server could not be found.');
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_server_id::text || ':' || p_ip_hash, 0));

  select max(created_at) into v_last
  from public.votes
  where server_id = p_server_id and ip_hash = p_ip_hash;

  if v_last is not null and v_last > now() - interval '24 hours' then
    return jsonb_build_object(
      'ok', false,
      'message', 'You have already voted for this server in the last 24 hours. Come back tomorrow!',
      'next_vote_at', to_jsonb(v_last + interval '24 hours')
    );
  end if;

  insert into public.votes (server_id, voter_name, ip_hash)
  values (p_server_id, v_name, p_ip_hash);

  select * into v_server from public.servers where id = p_server_id;
  return jsonb_build_object(
    'ok', true,
    'message', 'Vote counted — thank you for supporting ' || v_server.name || '!',
    'monthly_votes', v_server.monthly_votes,
    'total_votes', v_server.total_votes
  );
end;
$$;

create or replace function public.get_vote_status(p_server_id uuid, p_username text)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select case when v.claimed then 2 else 1 end
    from public.votes v
    where v.server_id = p_server_id
      and lower(v.voter_name) = lower(btrim(coalesce(p_username, '')))
      and v.created_at > now() - interval '24 hours'
    order by v.created_at desc, v.id desc
    limit 1
  ), 0);
$$;

create or replace function public.claim_vote(p_server_id uuid, p_username text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id bigint;
begin
  select v.id into v_id
  from public.votes v
  where v.server_id = p_server_id
    and lower(v.voter_name) = lower(btrim(coalesce(p_username, '')))
    and v.created_at > now() - interval '24 hours'
    and v.claimed = false
  order by v.created_at desc, v.id desc
  limit 1
  for update skip locked;

  if v_id is null then
    return 0;
  end if;

  update public.votes
  set claimed = true
  where id = v_id and claimed = false;

  if not found then
    return 0;
  end if;

  return 1;
end;
$$;

revoke all on function public.cast_vote(uuid, text, text) from public, anon, authenticated;
grant execute on function public.cast_vote(uuid, text, text) to service_role;
revoke all on function public.get_vote_status(uuid, text) from public, anon, authenticated;
grant execute on function public.get_vote_status(uuid, text) to service_role;
revoke all on function public.claim_vote(uuid, text) from public, anon, authenticated;
grant execute on function public.claim_vote(uuid, text) to service_role;

create or replace function public.reset_monthly_votes_service()
returns void
language sql
security definer
set search_path = public
as $$
  update public.servers set monthly_votes = 0;
$$;

revoke all on function public.reset_monthly_votes_service() from public, anon, authenticated;
grant execute on function public.reset_monthly_votes_service() to service_role;

-- Monthly ranking counters reset at 00:00 UTC on the 1st of each month.
create extension if not exists pg_cron;

do $$
declare
  v_job_id bigint;
begin
  select jobid into v_job_id from cron.job where jobname = 'reset-monthly-votes';
  if v_job_id is not null then
    perform cron.unschedule(v_job_id);
  end if;
end;
$$;

select cron.schedule(
  'reset-monthly-votes',
  '0 0 1 * *',
  'select public.reset_monthly_votes_service();'
);

-- Deleting a vote only reduces monthly_votes when the vote belongs to the
-- current UTC calendar month; total_votes always decreases (floored at 0).
create or replace function public.on_vote_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.servers
  set total_votes = greatest(total_votes - 1, 0),
      monthly_votes = case
        when old.created_at >= (date_trunc('month', now() at time zone 'UTC') at time zone 'UTC')
          then greatest(monthly_votes - 1, 0)
        else monthly_votes
      end
  where id = old.server_id;
  return old;
end;
$$;

-- Public top-voters aggregate: only published servers and UTC month boundary.
create or replace function public.get_top_voters(p_server_id uuid, p_limit integer default 5)
returns table (nickname text, votes bigint)
language sql
stable
security definer
set search_path = public
as $$
  with monthly as (
    select
      min(v.voter_name) as nickname,
      lower(v.voter_name) as voter_key,
      count(*)::bigint as votes
    from public.votes v
    join public.servers s on s.id = v.server_id
    where v.server_id = p_server_id
      and s.published = true
      and v.created_at >= (date_trunc('month', now() at time zone 'UTC') at time zone 'UTC')
    group by lower(v.voter_name)
  )
  select nickname, votes
  from monthly
  order by votes desc, lower(nickname) asc
  limit greatest(1, least(coalesce(p_limit, 5), 100));
$$;

-- ---------------------------------------------------------------------------
-- 3. Atomic counters and concurrency-safe rating refresh
-- ---------------------------------------------------------------------------

create or replace function public.on_favorite_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.servers
  set favorite_count = favorite_count + 1
  where id = new.server_id;
  return new;
end;
$$;

create or replace function public.on_favorite_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.servers
  set favorite_count = greatest(favorite_count - 1, 0)
  where id = old.server_id;
  return old;
end;
$$;

revoke all on function public.on_favorite_insert() from public, anon, authenticated;
revoke all on function public.on_favorite_delete() from public, anon, authenticated;

drop trigger if exists favorites_counter on public.favorites;
drop trigger if exists favorites_increment on public.favorites;
drop trigger if exists favorites_decrement on public.favorites;
create trigger favorites_increment
  after insert on public.favorites
  for each row execute function public.on_favorite_insert();
create trigger favorites_decrement
  after delete on public.favorites
  for each row execute function public.on_favorite_delete();

drop function if exists public.on_favorite_change();

-- Backfill denormalized favorite totals from the base table.
update public.servers s
set favorite_count = coalesce((select count(*) from public.favorites f where f.server_id = s.id), 0);

create or replace function public.refresh_server_rating()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.server_id, old.server_id);
  perform 1 from public.servers where id = target for update;
  update public.servers
  set rating_average = coalesce((select round(avg(rating)::numeric, 2) from public.reviews where server_id = target), 0),
      rating_count = (select count(*) from public.reviews where server_id = target)
  where id = target;
  return coalesce(new, old);
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Safe indexes (existing indexes are kept)
-- ---------------------------------------------------------------------------

-- Foreign keys
create index if not exists idx_favorites_server_id on public.favorites (server_id);
create index if not exists idx_reviews_user_created on public.reviews (user_id, created_at desc);
create index if not exists idx_servers_owner_id on public.servers (owner_id);
create index if not exists idx_posts_author_id on public.posts (author_id);
create index if not exists idx_media_assets_created_by on public.media_assets (created_by);

-- Time/reporting
create index if not exists idx_votes_created_at on public.votes (created_at desc);
create index if not exists idx_reviews_created_at on public.reviews (created_at desc);

-- Published listing sorts/filters
create index if not exists idx_servers_published_monthly_votes on public.servers (monthly_votes desc, total_votes desc) where published;
create index if not exists idx_servers_published_rating on public.servers (rating_average desc, rating_count desc) where published;
create index if not exists idx_servers_published_players on public.servers (players_online desc, monthly_votes desc) where published;
create index if not exists idx_servers_published_created on public.servers (created_at desc) where published;
create index if not exists idx_servers_published_updated on public.servers (updated_at desc) where published;
create index if not exists idx_servers_published_name on public.servers (name) where published;
create index if not exists idx_servers_published_country_votes on public.servers (country_name, monthly_votes desc) where published;
create index if not exists idx_servers_published_version_votes on public.servers (version, monthly_votes desc) where published;
