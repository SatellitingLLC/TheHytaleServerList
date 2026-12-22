-- Stable numeric identifiers for blog posts: /blog/<number>/<slug>.
-- Existing posts are numbered deterministically in publication order
-- (oldest = 1); new posts receive the next number automatically.

create sequence if not exists public.posts_post_number_seq;

alter table public.posts add column if not exists post_number integer;

-- Backfill any un-numbered posts, starting after the current maximum so a
-- partially-numbered table can never collide on the unique constraint.
with numbered as (
  select
    id,
    coalesce((select max(post_number) from public.posts), 0)
      + row_number() over (order by published_at asc, created_at asc, id asc) as rn
  from public.posts
  where post_number is null
)
update public.posts p
set post_number = numbered.rn
from numbered
where p.id = numbered.id;

alter sequence public.posts_post_number_seq owned by public.posts.post_number;

select setval(
  'public.posts_post_number_seq',
  greatest(coalesce((select max(post_number) from public.posts), 1), 1),
  (select count(*) > 0 from public.posts)
);

alter table public.posts alter column post_number set default nextval('public.posts_post_number_seq');
alter table public.posts alter column post_number set not null;

do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'posts_post_number_key') then
    alter table public.posts add constraint posts_post_number_key unique (post_number);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'posts_post_number_check') then
    alter table public.posts add constraint posts_post_number_check check (post_number > 0);
  end if;
end $$;

grant usage, select on sequence public.posts_post_number_seq to authenticated, service_role;
