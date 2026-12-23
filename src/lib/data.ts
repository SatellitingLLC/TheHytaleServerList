import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { createDataLoadError } from "@/lib/error-classification";
import { SERVER_PAGE_SIZE, type ServerSort } from "@/lib/constants";
import { sanitizeSearch } from "@/lib/utils";
import {
  stripServerSecret,
  type AdminServer,
  type MediaAssetRow,
  type MediaType,
  type PostRow,
  type ProfileRow,
  type ReviewRow,
  type ServerFaqRow,
  type ServerListResult,
  type ServerLite,
  type ServerPublic,
  type ServerRow,
  type ServerVotifierConfigRow,
} from "@/lib/types";

export type ServerQuery = {
  q?: string;
  tags?: string[];
  country?: string;
  version?: string;
  status?: string;
  sort?: ServerSort;
  page?: number;
  perPage?: number;
};

const SERVER_SORTS: Record<ServerSort, { column: string; ascending: boolean }[]> = {
  votes: [
    { column: "monthly_votes", ascending: false },
    { column: "total_votes", ascending: false },
  ],
  total_votes: [{ column: "total_votes", ascending: false }],
  rating: [
    { column: "rating_average", ascending: false },
    { column: "rating_count", ascending: false },
  ],
  players: [
    { column: "players_online", ascending: false },
    { column: "monthly_votes", ascending: false },
  ],
  newest: [{ column: "created_at", ascending: false }],
  updated: [{ column: "updated_at", ascending: false }],
  name: [{ column: "name", ascending: true }],
};

export async function getServers(query: ServerQuery = {}): Promise<ServerListResult> {
  const supabase = await createClient();
  const page = Math.max(1, Math.floor(query.page ?? 1));
  const perPage = Math.min(50, Math.max(1, query.perPage ?? SERVER_PAGE_SIZE));
  const from = (page - 1) * perPage;
  const sort = query.sort ?? "votes";
  const cleaned = query.q ? sanitizeSearch(query.q) : "";
  const tags = (query.tags ?? []).map((t) => sanitizeSearch(t)).filter(Boolean);

  let request = supabase.from("servers").select("*", { count: "exact" }).eq("published", true);

  if (cleaned) {
    request = request.or(
      `name.ilike.%${cleaned}%,tagline.ilike.%${cleaned}%,description.ilike.%${cleaned}%`,
    );
  }
  if (tags.length > 0) request = request.overlaps("tags", tags);
  if (query.country) request = request.eq("country_name", query.country);
  if (query.version) request = request.eq("version", query.version);
  if (query.status === "online" || query.status === "offline") {
    request = request.eq("status", query.status);
  }

  for (const rule of SERVER_SORTS[sort] ?? SERVER_SORTS.votes) {
    request = request.order(rule.column, { ascending: rule.ascending });
  }
  request = request.order("name", { ascending: true }).range(from, from + perPage - 1);

  const { data, count, error } = await request;
  if (error) {
    const outOfRange =
      error.code === "PGRST103" ||
      /range not satisfiable/i.test(error.message);
    if (outOfRange) {
      // PostgREST returns 416 when the requested page starts past the last row.
      // Fetch the filtered total so the directory renders a clean empty state.
      let countRequest = supabase.from("servers").select("*", { count: "exact", head: true }).eq("published", true);
      if (cleaned) {
        countRequest = countRequest.or(
          `name.ilike.%${cleaned}%,tagline.ilike.%${cleaned}%,description.ilike.%${cleaned}%`,
        );
      }
      if (tags.length > 0) countRequest = countRequest.overlaps("tags", tags);
      if (query.country) countRequest = countRequest.eq("country_name", query.country);
      if (query.version) countRequest = countRequest.eq("version", query.version);
      if (query.status === "online" || query.status === "offline") {
        countRequest = countRequest.eq("status", query.status);
      }
      const { count: totalCount } = await countRequest;
      const total = totalCount ?? 0;
      return {
        servers: [],
        count: total,
        page,
        perPage,
        totalPages: Math.max(1, Math.ceil(total / perPage)),
      };
    }
    throw createDataLoadError(`Could not load servers: ${error.message}`, error);
  }

  const servers = ((data ?? []) as ServerRow[]).map(stripServerSecret);
  const total = count ?? servers.length;

  return {
    servers,
    count: total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getAllServersLite(): Promise<ServerLite[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("servers")
    .select(
      "id,server_number,slug,name,tagline,banner_url,icon_url,status,players_online,max_players,monthly_votes,total_votes,rating_average,rating_count,tags,version,country_code,country_name,created_at,updated_at",
    )
    .eq("published", true)
    .order("monthly_votes", { ascending: false });
  if (error) throw createDataLoadError(`Could not load server index: ${error.message}`, error);
  return (data ?? []) as ServerLite[];
}

export const getServerBySlug = cache(async (slug: string): Promise<ServerPublic | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("servers").select("*").eq("slug", slug).maybeSingle();
  if (error) throw createDataLoadError(`Could not load server: ${error.message}`, error);
  return data ? stripServerSecret(data as ServerRow) : null;
});

export const getServerByNumber = cache(async (serverNumber: number): Promise<ServerPublic | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("servers").select("*").eq("server_number", serverNumber).maybeSingle();
  if (error) throw createDataLoadError(`Could not load server: ${error.message}`, error);
  return data ? stripServerSecret(data as ServerRow) : null;
});

export async function getServerFaqs(serverId: string): Promise<ServerFaqRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("server_faqs")
    .select("*")
    .eq("server_id", serverId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw createDataLoadError(`Could not load server FAQ: ${error.message}`, error);
  return (data ?? []) as ServerFaqRow[];
}

export async function getAdminServerById(id: string): Promise<AdminServer | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("servers").select("*").eq("id", id).maybeSingle();
  if (error) throw createDataLoadError(`Could not load server: ${error.message}`, error);
  if (!data) return null;
  const { data: keyRow, error: keyError } = await supabase
    .from("server_api_keys")
    .select("api_key")
    .eq("server_id", id)
    .maybeSingle();
  if (keyError) throw createDataLoadError(`Could not load server API key: ${keyError.message}`, keyError);
  const { data: votifierConfig, error: votifierError } = await supabase
    .from("server_votifier_configs")
    .select("*")
    .eq("server_id", id)
    .maybeSingle();
  if (votifierError) {
    throw createDataLoadError(`Could not load server Votifier config: ${votifierError.message}`, votifierError);
  }
  const { data: faqs, error: faqsError } = await supabase
    .from("server_faqs")
    .select("*")
    .eq("server_id", id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (faqsError) throw createDataLoadError(`Could not load server FAQ: ${faqsError.message}`, faqsError);
  return {
    ...(data as ServerRow),
    api_key: (keyRow as { api_key: string } | null)?.api_key ?? null,
    votifier_config: (votifierConfig as ServerVotifierConfigRow | null) ?? null,
    faqs: (faqs ?? []) as ServerFaqRow[],
  };
}

export async function getOwnedServers(userId: string): Promise<ServerPublic[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("servers")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw createDataLoadError(`Could not load your servers: ${error.message}`, error);
  return ((data ?? []) as ServerRow[]).map(stripServerSecret);
}

export async function getOwnedServerById(userId: string, id: string): Promise<AdminServer | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("servers")
    .select("*")
    .eq("id", id)
    .eq("owner_id", userId)
    .maybeSingle();
  if (error) throw createDataLoadError(`Could not load your server: ${error.message}`, error);
  if (!data) return null;

  const { data: keyRow, error: keyError } = await supabase
    .from("server_api_keys")
    .select("api_key")
    .eq("server_id", id)
    .maybeSingle();
  if (keyError) throw createDataLoadError(`Could not load your server API key: ${keyError.message}`, keyError);

  const { data: votifierConfig, error: votifierError } = await supabase
    .from("server_votifier_configs")
    .select("*")
    .eq("server_id", id)
    .maybeSingle();
  if (votifierError) {
    throw createDataLoadError(`Could not load your server Votifier config: ${votifierError.message}`, votifierError);
  }

  const { data: faqs, error: faqsError } = await supabase
    .from("server_faqs")
    .select("*")
    .eq("server_id", id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (faqsError) {
    throw createDataLoadError(`Could not load your server FAQ: ${faqsError.message}`, faqsError);
  }

  return {
    ...(data as ServerRow),
    api_key: (keyRow as { api_key: string } | null)?.api_key ?? null,
    votifier_config: (votifierConfig as ServerVotifierConfigRow | null) ?? null,
    faqs: (faqs ?? []) as ServerFaqRow[],
  };
}

export async function getTopRatedServers(limit = 4): Promise<ServerPublic[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("servers")
    .select("*")
    .eq("published", true)
    .gt("rating_count", 0)
    .order("rating_average", { ascending: false })
    .order("rating_count", { ascending: false })
    .order("monthly_votes", { ascending: false })
    .limit(limit);
  if (error) throw createDataLoadError(`Could not load top rated servers: ${error.message}`, error);
  return ((data ?? []) as ServerRow[]).map(stripServerSecret);
}

export async function getMostPlayedServers(limit = 4): Promise<ServerPublic[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("servers")
    .select("*")
    .eq("published", true)
    .order("players_online", { ascending: false })
    .order("monthly_votes", { ascending: false })
    .limit(limit);
  if (error) throw createDataLoadError(`Could not load most played servers: ${error.message}`, error);
  return ((data ?? []) as ServerRow[]).map(stripServerSecret);
}

export async function getFeaturedServers(limit = 3): Promise<ServerPublic[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("servers")
    .select("*")
    .eq("published", true)
    .eq("featured", true)
    .order("monthly_votes", { ascending: false })
    .limit(limit);
  if (error) throw createDataLoadError(`Could not load featured servers: ${error.message}`, error);
  return ((data ?? []) as ServerRow[]).map(stripServerSecret);
}

export async function getSimilarServers(server: ServerPublic, limit = 4): Promise<ServerPublic[]> {
  const supabase = await createClient();
  const collected: ServerPublic[] = [];
  const seen = new Set<string>([server.id]);

  if (server.tags.length > 0) {
    const { data } = await supabase
      .from("servers")
      .select("*")
      .eq("published", true)
      .neq("id", server.id)
      .overlaps("tags", server.tags)
      .order("monthly_votes", { ascending: false })
      .limit(limit + 2);
    for (const row of (data ?? []) as ServerRow[]) {
      if (!seen.has(row.id) && collected.length < limit) {
        seen.add(row.id);
        collected.push(stripServerSecret(row));
      }
    }
  }

  if (collected.length < limit) {
    const { data } = await supabase
      .from("servers")
      .select("*")
      .eq("published", true)
      .neq("id", server.id)
      .order("monthly_votes", { ascending: false })
      .limit(limit + 4);
    for (const row of (data ?? []) as ServerRow[]) {
      if (!seen.has(row.id) && collected.length < limit) {
        seen.add(row.id);
        collected.push(stripServerSecret(row));
      }
    }
  }

  return collected;
}

export async function getServerRank(monthlyVotes: number): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("servers")
    .select("*", { count: "exact", head: true })
    .eq("published", true)
    .gt("monthly_votes", monthlyVotes);
  if (error) throw createDataLoadError(`Could not load server rank: ${error.message}`, error);
  return (count ?? 0) + 1;
}

export async function getServerReviews(serverId: string): Promise<ReviewRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("server_id", serverId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw createDataLoadError(`Could not load reviews: ${error.message}`, error);
  return (data ?? []) as ReviewRow[];
}

export async function getTopVoters(serverId: string, limit = 5): Promise<{ name: string; votes: number }[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_top_voters", {
    p_server_id: serverId,
    p_limit: limit,
  });
  if (error || !data) return [];
  return (data as { nickname: string; votes: number | string }[]).map((row) => ({
    name: row.nickname,
    votes: Number(row.votes),
  }));
}

export async function getServerVoteSummary(serverId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("servers")
    .select("monthly_votes, total_votes")
    .eq("id", serverId)
    .maybeSingle();
  return {
    month: data?.monthly_votes ?? 0,
    total: data?.total_votes ?? 0,
  };
}

export async function getUserFavorite(userId: string, serverId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("favorites")
    .select("server_id")
    .eq("user_id", userId)
    .eq("server_id", serverId)
    .maybeSingle();
  return Boolean(data);
}

export async function getUserFavorites(userId: string): Promise<ServerPublic[]> {
  const supabase = await createClient();
  const { data: favorites, error } = await supabase
    .from("favorites")
    .select("server_id, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return [];
  const ids = (favorites ?? []).map((f) => f.server_id);
  if (ids.length === 0) return [];
  const { data } = await supabase.from("servers").select("*").in("id", ids).eq("published", true);
  const rows = ((data ?? []) as ServerRow[]).map(stripServerSecret);
  const order = new Map(ids.map((id, index) => [id, index]));
  return rows.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

export type UserReviewWithServer = ReviewRow & {
  server: Pick<ServerRow, "name" | "slug" | "icon_url" | "server_number"> | null;
};

export async function getUserReviews(userId: string): Promise<UserReviewWithServer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) return [];
  const reviews = (data ?? []) as ReviewRow[];
  if (reviews.length === 0) return [];
  const serverIds = [...new Set(reviews.map((r) => r.server_id))];
  const { data: servers } = await supabase
    .from("servers")
    .select("id,name,slug,icon_url,server_number")
    .in("id", serverIds);
  const map = new Map(
    ((servers ?? []) as { id: string; name: string; slug: string; icon_url: string | null; server_number: number }[]).map((s) => [
      s.id,
      s,
    ]),
  );
  return reviews.map((review) => {
    const s = map.get(review.server_id);
    return {
      ...review,
      server: s ? { name: s.name, slug: s.slug, icon_url: s.icon_url, server_number: s.server_number } : null,
    };
  });
}

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

export type PostListResult = {
  posts: PostRow[];
  count: number;
  page: number;
  perPage: number;
  totalPages: number;
};

export async function getPosts(opts: { page?: number; perPage?: number; category?: string } = {}): Promise<PostListResult> {
  const supabase = createPublicClient();
  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const perPage = Math.min(30, Math.max(1, opts.perPage ?? 6));
  const from = (page - 1) * perPage;
  let request = supabase.from("posts").select("*", { count: "exact" }).eq("published", true);
  if (opts.category) request = request.eq("category", opts.category);
  const { data, count, error } = await request
    .order("published_at", { ascending: false })
    .range(from, from + perPage - 1);
  if (error) throw createDataLoadError(`Could not load posts: ${error.message}`, error);
  const total = count ?? 0;
  return {
    posts: (data ?? []) as PostRow[],
    count: total,
    page,
    perPage,
    totalPages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getAllPublishedPosts(): Promise<PostRow[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw createDataLoadError(`Could not load posts: ${error.message}`, error);
  return (data ?? []) as PostRow[];
}

export async function getPublishedPostRefs(): Promise<Pick<PostRow, "post_number" | "slug">[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("post_number,slug")
    .eq("published", true)
    .order("post_number", { ascending: true });
  if (error) throw createDataLoadError(`Could not load posts: ${error.message}`, error);
  return (data ?? []) as Pick<PostRow, "post_number" | "slug">[];
}

export type LatestPublishedPost = Pick<PostRow, "post_number" | "slug" | "excerpt">;

async function loadLatestPublishedPost(): Promise<LatestPublishedPost | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("post_number, slug, excerpt")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .order("post_number", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw createDataLoadError(`Could not load latest post: ${error.message}`, error);
  return (data as LatestPublishedPost | null) ?? null;
}

/**
 * Newest published article for the global header announcement bar.
 * Cached indefinitely under the "posts" tag; mutations revalidate it on demand.
 */
export const getLatestPublishedPost = unstable_cache(loadLatestPublishedPost, ["latest-published-post"], {
  tags: ["posts"],
  revalidate: false,
});

export const getPostByNumber = cache(async (postNumber: number): Promise<PostRow | null> => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("post_number", postNumber)
    .eq("published", true)
    .maybeSingle();
  if (error) throw createDataLoadError(`Could not load post: ${error.message}`, error);
  return (data as PostRow | null) ?? null;
});

export async function getRelatedPosts(post: Pick<PostRow, "id" | "category">, limit = 3): Promise<PostRow[]> {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .neq("id", post.id)
    .order("published_at", { ascending: false })
    .limit(limit + 3);
  const rows = (data ?? []) as PostRow[];
  return rows
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, limit);
}

export async function getAllPostsAdmin(): Promise<PostRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("*").order("published_at", { ascending: false });
  if (error) throw createDataLoadError(`Could not load posts: ${error.message}`, error);
  return (data ?? []) as PostRow[];
}

export async function getPostByIdAdmin(id: string): Promise<PostRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (error) throw createDataLoadError(`Could not load post: ${error.message}`, error);
  return (data as PostRow | null) ?? null;
}

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------

export async function getMediaAssets(opts: { type?: MediaType; limit?: number; featuredOnly?: boolean } = {}): Promise<MediaAssetRow[]> {
  const supabase = createPublicClient();
  let request = supabase.from("media_assets").select("*");
  if (opts.type) request = request.eq("type", opts.type);
  if (opts.featuredOnly) request = request.eq("featured", true);
  if (opts.limit) request = request.limit(opts.limit);
  const { data, error } = await request.order("featured", { ascending: false }).order("created_at", { ascending: false });
  if (error) throw createDataLoadError(`Could not load media: ${error.message}`, error);
  return (data ?? []) as MediaAssetRow[];
}

export async function getMediaAssetById(id: string): Promise<MediaAssetRow | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("media_assets").select("*").eq("id", id).maybeSingle();
  return (data as MediaAssetRow | null) ?? null;
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function getAllServersAdmin(): Promise<ServerRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("servers").select("*").order("monthly_votes", { ascending: false });
  if (error) throw createDataLoadError(`Could not load servers: ${error.message}`, error);
  return (data ?? []) as ServerRow[];
}

export async function getProfilesAdmin(): Promise<ProfileRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
  if (error) throw createDataLoadError(`Could not load users: ${error.message}`, error);
  return (data ?? []) as ProfileRow[];
}

export type AdminReview = ReviewRow & {
  server_name?: string | null;
  server_slug?: string | null;
  server_number?: number | null;
};

export async function getRecentReviewsAdmin(limit = 8): Promise<AdminReview[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("reviews").select("*").order("created_at", { ascending: false }).limit(limit);
  const reviews = (data ?? []) as ReviewRow[];
  if (reviews.length === 0) return [];
  const serverIds = [...new Set(reviews.map((r) => r.server_id))];
  const { data: servers } = await supabase.from("servers").select("id,name,slug,server_number").in("id", serverIds);
  const map = new Map(
    ((servers ?? []) as { id: string; name: string; slug: string; server_number: number }[]).map((s) => [s.id, s]),
  );
  return reviews.map((r) => ({
    ...r,
    server_name: map.get(r.server_id)?.name ?? null,
    server_slug: map.get(r.server_id)?.slug ?? null,
    server_number: map.get(r.server_id)?.server_number ?? null,
  }));
}

export type DashboardData = {
  serverCount: number;
  publishedCount: number;
  onlineCount: number;
  postCount: number;
  draftCount: number;
  mediaCount: number;
  userCount: number;
  reviewCount: number;
  votesThisMonth: number;
  topServers: ServerRow[];
  recentReviews: AdminReview[];
};

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const start = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();

  const [serversRes, publishedRes, onlineRes, postsRes, draftsRes, mediaRes, usersRes, reviewsRes, votesRes, topRes, recentReviews] =
    await Promise.all([
      supabase.from("servers").select("*", { count: "exact", head: true }),
      supabase.from("servers").select("*", { count: "exact", head: true }).eq("published", true),
      supabase.from("servers").select("*", { count: "exact", head: true }).eq("published", true).eq("status", "online"),
      supabase.from("posts").select("*", { count: "exact", head: true }),
      supabase.from("posts").select("*", { count: "exact", head: true }).eq("published", false),
      supabase.from("media_assets").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("reviews").select("*", { count: "exact", head: true }),
      supabase.from("votes").select("*", { count: "exact", head: true }).gte("created_at", start),
      supabase.from("servers").select("*").order("monthly_votes", { ascending: false }).limit(6),
      getRecentReviewsAdmin(6),
    ]);

  return {
    serverCount: serversRes.count ?? 0,
    publishedCount: publishedRes.count ?? 0,
    onlineCount: onlineRes.count ?? 0,
    postCount: postsRes.count ?? 0,
    draftCount: draftsRes.count ?? 0,
    mediaCount: mediaRes.count ?? 0,
    userCount: usersRes.count ?? 0,
    reviewCount: reviewsRes.count ?? 0,
    votesThisMonth: votesRes.count ?? 0,
    topServers: (topRes.data ?? []) as ServerRow[],
    recentReviews,
  };
}

// ---------------------------------------------------------------------------
// Aggregates (computed from published servers for directory + stats pages)
// ---------------------------------------------------------------------------

export type DirectoryStats = Awaited<ReturnType<typeof getDirectoryStats>>;

export const getDirectoryStats = cache(async () => {
  const servers = await getAllServersLite();
  const countryMap = new Map<string, { code: string; name: string; count: number; players: number }>();
  const versionMap = new Map<string, { version: string; count: number; players: number }>();
  const tagMap = new Map<string, number>();

  let online = 0;
  let offline = 0;
  let playersOnline = 0;
  let maxPlayers = 0;
  let monthlyVotes = 0;
  let totalVotes = 0;
  let ratingSum = 0;
  let ratingCount = 0;
  let lastUpdatedAt: string | null = null;
  let lastUpdatedTime = Number.NEGATIVE_INFINITY;

  for (const server of servers) {
    if (server.status === "online") online += 1;
    else offline += 1;
    playersOnline += server.players_online;
    maxPlayers += server.max_players;
    monthlyVotes += server.monthly_votes;
    totalVotes += server.total_votes;
    ratingSum += server.rating_average * server.rating_count;
    ratingCount += server.rating_count;

    const updatedTime = Date.parse(server.updated_at);
    if (Number.isFinite(updatedTime) && updatedTime > lastUpdatedTime) {
      lastUpdatedTime = updatedTime;
      lastUpdatedAt = server.updated_at;
    }

    const c = countryMap.get(server.country_code) ?? {
      code: server.country_code,
      name: server.country_name,
      count: 0,
      players: 0,
    };
    c.count += 1;
    c.players += server.players_online;
    countryMap.set(server.country_code, c);

    const v = versionMap.get(server.version) ?? { version: server.version, count: 0, players: 0 };
    v.count += 1;
    v.players += server.players_online;
    versionMap.set(server.version, v);

    for (const tag of server.tags) {
      tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
    }
  }

  const countries = [...countryMap.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const versions = [...versionMap.values()].sort((a, b) => b.count - a.count || b.version.localeCompare(a.version));
  const tags = [...tagMap.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  return {
    servers,
    totalServers: servers.length,
    lastUpdatedAt,
    online,
    offline,
    playersOnline,
    maxPlayers,
    monthlyVotes,
    totalVotes,
    ratingCount,
    averageRating: ratingCount ? ratingSum / ratingCount : 0,
    countries,
    versions,
    tags,
    topByVotes: [...servers].sort((a, b) => b.monthly_votes - a.monthly_votes).slice(0, 5),
    topByPlayers: [...servers].sort((a, b) => b.players_online - a.players_online).slice(0, 5),
  };
});
