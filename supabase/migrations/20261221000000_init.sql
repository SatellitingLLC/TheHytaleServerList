-- The Hytale Server List — core schema, RLS policies, RPCs and storage.
-- Run with `supabase db reset` (local) or `supabase db push` (hosted project).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Types & tables
-- ---------------------------------------------------------------------------

do $$ begin
  create type public.user_role as enum ('user', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_type as enum ('banner', 'icon', 'wallpaper', 'promo');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (username ~ '^[A-Za-z0-9_]{3,24}$'),
  display_name text,
  avatar_url text,
  bio text check (char_length(bio) <= 280),
  role public.user_role not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));

create table if not exists public.servers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 60),
  ip text not null,
  port integer check (port is null or (port between 1 and 65535)),
  tagline text not null check (char_length(tagline) between 4 and 280),
  description text not null default '',
  banner_url text,
  icon_url text,
  country_code text not null default 'US' check (country_code ~ '^[A-Z]{2}$'),
  country_name text not null default 'United States',
  version text not null default '0.8.3',
  tags text[] not null default '{}',
  status text not null default 'online' check (status in ('online', 'offline')),
  players_online integer not null default 0 check (players_online >= 0),
  max_players integer not null default 100 check (max_players > 0),
  uptime numeric(5, 2) not null default 100 check (uptime between 0 and 100),
  website_url text,
  discord_url text,
  youtube_url text,
  twitter_url text,
  video_url text,
  featured boolean not null default false,
  sponsored boolean not null default false,
  published boolean not null default true,
  owner_id uuid references public.profiles(id) on delete set null,
  api_key uuid not null unique default gen_random_uuid(),
  total_votes integer not null default 0,
  monthly_votes integer not null default 0,
  rating_average numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  view_count integer not null default 0,
  join_count integer not null default 0,
  favorite_count integer not null default 0,
  last_ping_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists servers_tags_idx on public.servers using gin (tags);
create index if not exists servers_published_idx on public.servers (published);
create index if not exists servers_monthly_votes_idx on public.servers (monthly_votes desc);
create index if not exists servers_rating_idx on public.servers (rating_average desc);
create index if not exists servers_created_idx on public.servers (created_at desc);
create index if not exists servers_country_idx on public.servers (country_code);
create index if not exists servers_version_idx on public.servers (version);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  server_id uuid not null references public.servers(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text check (char_length(title) <= 120),
  body text not null check (char_length(body) between 4 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (server_id, user_id)
);

create index if not exists reviews_server_idx on public.reviews (server_id, created_at desc);

create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  server_id uuid not null references public.servers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, server_id)
);

create table if not exists public.votes (
  id bigserial primary key,
  server_id uuid not null references public.servers(id) on delete cascade,
  voter_name text not null check (char_length(voter_name) between 2 and 32),
  ip_hash text not null,
  claimed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists votes_server_created_idx on public.votes (server_id, created_at desc);
create index if not exists votes_server_ip_idx on public.votes (server_id, ip_hash, created_at desc);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 4 and 160),
  excerpt text not null default '',
  content text not null default '',
  cover_url text,
  category text not null default 'News',
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null default 'The Hytale Server List Team',
  published boolean not null default true,
  published_at timestamptz not null default now(),
  read_minutes integer not null default 4 check (read_minutes between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_idx on public.posts (published, published_at desc);

create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  description text not null default '',
  type public.media_type not null default 'banner',
  url text not null,
  thumbnail_url text,
  width integer,
  height integer,
  file_size bigint,
  tags text[] not null default '{}',
  featured boolean not null default false,
  downloads integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists media_type_idx on public.media_assets (type);

-- ---------------------------------------------------------------------------
-- Helper functions & triggers
-- ---------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  final_username text;
  suffix integer := 0;
begin
  base_username := regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', ''), '[^A-Za-z0-9_]', '', 'g');
  if length(base_username) < 3 then
    base_username := regexp_replace(split_part(coalesce(new.email, 'player'), '@', 1), '[^A-Za-z0-9_]', '', 'g');
  end if;
  if length(base_username) < 3 then
    base_username := 'player_' || substr(new.id::text, 1, 6);
  end if;
  base_username := left(base_username, 20);
  final_username := base_username;
  while exists (select 1 from public.profiles where lower(username) = lower(final_username)) loop
    suffix := suffix + 1;
    final_username := left(base_username, 20 - length(suffix::text)) || suffix::text;
  end loop;

  insert into public.profiles (id, username, display_name, avatar_url, role)
  values (
    new.id,
    final_username,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), final_username),
    nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Block privilege escalation through the profiles table while still allowing
-- admins and the service role to promote or demote users.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and auth.role() is distinct from 'service_role'
     and session_user not in ('postgres', 'supabase_admin')
     and not public.is_admin() then
    raise exception 'Only administrators can change account roles.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_role on public.profiles;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

drop trigger if exists media_set_updated_at on public.media_assets;
create trigger media_set_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- Reviews: force the author name to match the reviewer's profile. Seed /
-- service-role inserts (auth.uid() is null) keep their provided author name.
create or replace function public.enforce_review_author()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  profile_username text;
begin
  if auth.uid() is not null then
    select username into profile_username from public.profiles where id = auth.uid();
    if profile_username is not null then
      new.author_name := profile_username;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists reviews_enforce_author on public.reviews;
create trigger reviews_enforce_author
  before insert or update on public.reviews
  for each row execute function public.enforce_review_author();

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
  update public.servers
  set rating_average = coalesce((select round(avg(rating)::numeric, 2) from public.reviews where server_id = target), 0),
      rating_count = (select count(*) from public.reviews where server_id = target)
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists reviews_refresh_rating on public.reviews;
create trigger reviews_refresh_rating
  after insert or update of rating, server_id or delete on public.reviews
  for each row execute function public.refresh_server_rating();

-- Votes: keep denormalised counters in sync.
create or replace function public.on_vote_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.servers
  set total_votes = total_votes + 1,
      monthly_votes = monthly_votes + 1
  where id = new.server_id;
  return new;
end;
$$;

create or replace function public.on_vote_delete()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.servers
  set total_votes = greatest(total_votes - 1, 0),
      monthly_votes = greatest(monthly_votes - 1, 0)
  where id = old.server_id;
  return old;
end;
$$;

drop trigger if exists votes_insert_counter on public.votes;
create trigger votes_insert_counter
  after insert on public.votes
  for each row execute function public.on_vote_insert();

drop trigger if exists votes_delete_counter on public.votes;
create trigger votes_delete_counter
  after delete on public.votes
  for each row execute function public.on_vote_delete();

-- Favorites: keep server counter in sync.
create or replace function public.on_favorite_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  target := coalesce(new.server_id, old.server_id);
  update public.servers
  set favorite_count = (select count(*) from public.favorites where server_id = target)
  where id = target;
  return coalesce(new, old);
end;
$$;

drop trigger if exists favorites_counter on public.favorites;
create trigger favorites_counter
  after insert or delete on public.favorites
  for each row execute function public.on_favorite_change();

-- ---------------------------------------------------------------------------
-- RPCs used by the app and the public API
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
  v_name := left(trim(coalesce(p_voter_name, '')), 32);
  if char_length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'message', 'Please enter a Hytale username (2–32 characters).');
  end if;
  if p_ip_hash is null or char_length(p_ip_hash) < 8 then
    return jsonb_build_object('ok', false, 'message', 'Could not verify your request. Please refresh and try again.');
  end if;

  select * into v_server from public.servers where id = p_server_id and published = true;
  if not found then
    return jsonb_build_object('ok', false, 'message', 'That server could not be found.');
  end if;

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

create or replace function public.increment_server_view(p_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.servers set view_count = view_count + 1 where slug = p_slug and published = true;
end;
$$;

create or replace function public.record_server_join(p_slug text)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.servers set join_count = join_count + 1
  where slug = p_slug and published = true
  returning join_count into v_count;
  return coalesce(v_count, 0);
end;
$$;

create or replace function public.increment_media_download(p_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.media_assets set downloads = downloads + 1
  where id = p_id
  returning downloads into v_count;
  return coalesce(v_count, 0);
end;
$$;

create or replace function public.reset_monthly_votes()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Only administrators can reset monthly votes.' using errcode = '42501';
  end if;
  update public.servers set monthly_votes = 0;
end;
$$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.cast_vote(uuid, text, text) to anon, authenticated;
grant execute on function public.increment_server_view(text) to anon, authenticated;
grant execute on function public.record_server_join(text) to anon, authenticated;
grant execute on function public.increment_media_download(uuid) to anon, authenticated;
grant execute on function public.reset_monthly_votes() to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.servers enable row level security;
alter table public.reviews enable row level security;
alter table public.favorites enable row level security;
alter table public.votes enable row level security;
alter table public.posts enable row level security;
alter table public.media_assets enable row level security;

-- Profiles
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone" on public.profiles
  for select using (true);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles
  for update to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Servers
drop policy if exists "Published servers are public" on public.servers;
create policy "Published servers are public" on public.servers
  for select using (published = true or public.is_admin());

drop policy if exists "Admins can insert servers" on public.servers;
create policy "Admins can insert servers" on public.servers
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins can update servers" on public.servers;
create policy "Admins can update servers" on public.servers
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete servers" on public.servers;
create policy "Admins can delete servers" on public.servers
  for delete to authenticated using (public.is_admin());

-- Reviews
drop policy if exists "Reviews are public" on public.reviews;
create policy "Reviews are public" on public.reviews
  for select using (true);

drop policy if exists "Signed-in users can review a server" on public.reviews;
create policy "Signed-in users can review a server" on public.reviews
  for insert to authenticated
  with check (auth.uid() = user_id and rating between 1 and 5);

drop policy if exists "Authors and admins can edit reviews" on public.reviews;
create policy "Authors and admins can edit reviews" on public.reviews
  for update to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Authors and admins can delete reviews" on public.reviews;
create policy "Authors and admins can delete reviews" on public.reviews
  for delete to authenticated
  using (auth.uid() = user_id or public.is_admin());

-- Favorites
drop policy if exists "Users can see their favorites" on public.favorites;
create policy "Users can see their favorites" on public.favorites
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "Users can add favorites" on public.favorites;
create policy "Users can add favorites" on public.favorites
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "Users can remove favorites" on public.favorites;
create policy "Users can remove favorites" on public.favorites
  for delete to authenticated using (auth.uid() = user_id);

-- Votes (read-only for admins; writes happen through the cast_vote RPC)
drop policy if exists "Admins can view votes" on public.votes;
create policy "Admins can view votes" on public.votes
  for select to authenticated using (public.is_admin());

-- Blog posts
drop policy if exists "Published posts are public" on public.posts;
create policy "Published posts are public" on public.posts
  for select using (published = true or public.is_admin());

drop policy if exists "Admins can create posts" on public.posts;
create policy "Admins can create posts" on public.posts
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins can update posts" on public.posts;
create policy "Admins can update posts" on public.posts
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete posts" on public.posts;
create policy "Admins can delete posts" on public.posts
  for delete to authenticated using (public.is_admin());

-- Media library
drop policy if exists "Media assets are public" on public.media_assets;
create policy "Media assets are public" on public.media_assets
  for select using (true);

drop policy if exists "Admins can create media assets" on public.media_assets;
create policy "Admins can create media assets" on public.media_assets
  for insert to authenticated with check (public.is_admin());

drop policy if exists "Admins can update media assets" on public.media_assets;
create policy "Admins can update media assets" on public.media_assets
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins can delete media assets" on public.media_assets;
create policy "Admins can delete media assets" on public.media_assets
  for delete to authenticated using (public.is_admin());

-- Explicit table privileges (defence in depth on top of RLS)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles, public.servers, public.reviews, public.posts, public.media_assets to anon, authenticated;
grant select on public.favorites, public.votes to authenticated;
grant insert, update, delete on public.servers, public.posts, public.media_assets to authenticated;
grant insert, update, delete on public.reviews to authenticated;
grant insert, delete on public.favorites to authenticated;
grant update on public.profiles to authenticated;
grant all on public.profiles, public.servers, public.reviews, public.favorites, public.votes, public.posts, public.media_assets to service_role;
grant usage, select on sequence public.votes_id_seq to service_role;

-- ---------------------------------------------------------------------------
-- Storage bucket for admin-managed media & uploads
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Media bucket is publicly readable" on storage.objects;
create policy "Media bucket is publicly readable" on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists "Admins can upload media" on storage.objects;
create policy "Admins can upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can update media objects" on storage.objects;
create policy "Admins can update media objects" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_admin());

drop policy if exists "Admins can delete media objects" on storage.objects;
create policy "Admins can delete media objects" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_admin());
