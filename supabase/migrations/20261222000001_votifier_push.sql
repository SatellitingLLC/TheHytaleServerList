-- Native Votifier push configuration and delivery audit log.
-- Both tables are private: administrators can manage configs (and read the
-- audit log) through RLS, while only trusted server-side code using the
-- service-role/secret key can read configs during vote delivery and write
-- delivery results. Nothing here is exposed through the public API.

create table if not exists public.server_votifier_configs (
  server_id uuid primary key references public.servers(id) on delete cascade,
  enabled boolean not null default false,
  protocol text not null default 'v2' check (protocol in ('v1', 'v2')),
  host text,
  port integer not null default 8192 check (port between 1 and 65535),
  public_key text,
  token text,
  last_status text,
  last_error text,
  last_attempt_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint server_votifier_configs_enabled_host_check check (
    not enabled or (host is not null and btrim(host) <> '')
  ),
  constraint server_votifier_configs_enabled_auth_check check (
    not enabled or (
      (protocol = 'v2' and token is not null and char_length(token) >= 16)
      or (protocol = 'v1' and public_key is not null and btrim(public_key) <> '')
    )
  )
);

alter table public.server_votifier_configs enable row level security;

drop policy if exists "Admins can view Votifier configs" on public.server_votifier_configs;
create policy "Admins can view Votifier configs" on public.server_votifier_configs
  for select to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert Votifier configs" on public.server_votifier_configs;
create policy "Admins can insert Votifier configs" on public.server_votifier_configs
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update Votifier configs" on public.server_votifier_configs;
create policy "Admins can update Votifier configs" on public.server_votifier_configs
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete Votifier configs" on public.server_votifier_configs;
create policy "Admins can delete Votifier configs" on public.server_votifier_configs
  for delete to authenticated
  using (public.is_admin());

revoke all on table public.server_votifier_configs from public, anon, authenticated;
grant select, insert, update, delete on table public.server_votifier_configs to authenticated;
grant all on table public.server_votifier_configs to service_role;

create table if not exists public.votifier_deliveries (
  id bigserial primary key,
  server_id uuid not null references public.servers(id) on delete cascade,
  protocol text,
  username text,
  status text,
  error text,
  attempted_at timestamptz not null default now(),
  delivered_at timestamptz
);

create index if not exists idx_votifier_deliveries_server_attempted
  on public.votifier_deliveries (server_id, attempted_at desc);

alter table public.votifier_deliveries enable row level security;

drop policy if exists "Admins can view Votifier deliveries" on public.votifier_deliveries;
create policy "Admins can view Votifier deliveries" on public.votifier_deliveries
  for select to authenticated
  using (public.is_admin());

revoke all on table public.votifier_deliveries from public, anon, authenticated;
grant select on table public.votifier_deliveries to authenticated;
grant all on table public.votifier_deliveries to service_role;

revoke all on sequence public.votifier_deliveries_id_seq from public, anon, authenticated;
grant usage, select on sequence public.votifier_deliveries_id_seq to service_role;
