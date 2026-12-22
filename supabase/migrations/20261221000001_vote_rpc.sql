-- Public top-voters aggregate. The votes table itself stays private (it stores
-- hashed network fingerprints); this RPC only exposes the monthly leaderboard
-- of Hytale usernames for a single server.

create or replace function public.get_top_voters(p_server_id uuid, p_limit integer default 5)
returns table (nickname text, votes bigint)
language sql
stable
security definer
set search_path = public
as $$
  with monthly as (
    select
      min(voter_name) as nickname,
      lower(voter_name) as voter_key,
      count(*)::bigint as votes
    from public.votes
    where server_id = p_server_id
      and created_at >= date_trunc('month', now())
    group by lower(voter_name)
  )
  select nickname, votes
  from monthly
  order by votes desc, lower(nickname) asc
  limit greatest(1, least(coalesce(p_limit, 5), 100));
$$;

grant execute on function public.get_top_voters(uuid, integer) to anon, authenticated;
