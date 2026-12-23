-- Limit each server listing to at most five gamemode/feature tags.
-- Additive migration: normalizes existing rows and enforces the cap in Postgres.

update public.servers
set tags = tags[1:5]
where cardinality(tags) > 5;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'servers_tags_max_5'
      and conrelid = 'public.servers'::regclass
  ) then
    alter table public.servers
      add constraint servers_tags_max_5 check (cardinality(tags) <= 5);
  end if;
end
$$;
