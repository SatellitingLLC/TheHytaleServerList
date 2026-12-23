-- Structured per-server FAQs (curated question bank + owner/admin answers),
-- removal of the legacy generated-FAQ visibility flag, and the public
-- `server-media` bucket for validated/re-encoded owner uploads.

-- ---------------------------------------------------------------------------
-- server_faqs
-- ---------------------------------------------------------------------------

create table if not exists public.server_faqs (
  id uuid primary key default gen_random_uuid(),
  server_id uuid not null references public.servers(id) on delete cascade,
  question text not null check (char_length(question) between 3 and 200),
  answer text not null check (char_length(answer) between 1 and 500),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists server_faqs_server_order_idx
  on public.server_faqs (server_id, sort_order, created_at);

create unique index if not exists server_faqs_server_question_lower_idx
  on public.server_faqs (server_id, lower(question));

drop trigger if exists server_faqs_set_updated_at on public.server_faqs;
create trigger server_faqs_set_updated_at
  before update on public.server_faqs
  for each row execute function public.set_updated_at();

alter table public.server_faqs enable row level security;

-- FAQs are public only while the parent server is published (admins can read
-- everything, including unpublished drafts).
drop policy if exists "Server FAQs are public" on public.server_faqs;
create policy "Server FAQs are public" on public.server_faqs
  for select
  using (
    exists (
      select 1
      from public.servers s
      where s.id = server_id and s.published = true
    )
    or public.is_admin()
  );

drop policy if exists "Admins can insert server FAQs" on public.server_faqs;
create policy "Admins can insert server FAQs" on public.server_faqs
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update server FAQs" on public.server_faqs;
create policy "Admins can update server FAQs" on public.server_faqs
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete server FAQs" on public.server_faqs;
create policy "Admins can delete server FAQs" on public.server_faqs
  for delete to authenticated
  using (public.is_admin());

-- Owner/admin server actions write through trusted server-side clients with
-- explicit ownership checks; direct REST owner writes are not granted.
revoke all on table public.server_faqs from public, anon, authenticated;
grant select on table public.server_faqs to anon, authenticated;
grant insert, update, delete on table public.server_faqs to authenticated;
grant all on table public.server_faqs to service_role;

-- ---------------------------------------------------------------------------
-- Remove the legacy generated-FAQ visibility toggle
-- ---------------------------------------------------------------------------

alter table public.servers drop column if exists faq_enabled;

-- ---------------------------------------------------------------------------
-- Storage bucket for re-encoded server banners/icons
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'server-media',
  'server-media',
  true,
  5242880,
  array['image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Server media bucket is publicly readable" on storage.objects;
create policy "Server media bucket is publicly readable" on storage.objects
  for select using (bucket_id = 'server-media');

-- No insert/update/delete policies are created for client roles: uploads go
-- through /api/uploads/server-image using the server-only secret-key client.
