import type { MetadataRoute } from "next";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { getSiteUrl, getSupabaseEnv } from "@/lib/supabase/env";
import { postPath, serverPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/servers`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/gamemode`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/countries`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/versions`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/tags`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/media`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/stats`, lastModified: now, changeFrequency: "daily", priority: 0.6 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/help/api`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/votifier-setup`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/hosting`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/hytale`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/partners`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${base}/your-server`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/legal`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  try {
    const { url, publishableKey } = getSupabaseEnv();
    const supabase = createSupabaseClient<Database>(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [serversRes, postsRes] = await Promise.all([
      supabase.from("servers").select("server_number, slug, updated_at").eq("published", true),
      supabase.from("posts").select("post_number, slug, updated_at").eq("published", true),
    ]);

    const servers = (serversRes.data ?? []) as { server_number: number; slug: string; updated_at: string }[];
    const posts = (postsRes.data ?? []) as { post_number: number; slug: string; updated_at: string }[];

    const dynamicRoutes: MetadataRoute.Sitemap = [
      ...servers.map((server) => ({
        url: `${base}${serverPath(server)}`,
        lastModified: new Date(server.updated_at),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...posts.map((post) => ({
        url: `${base}${postPath(post)}`,
        lastModified: new Date(post.updated_at),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];

    return [...staticRoutes, ...dynamicRoutes];
  } catch {
    return staticRoutes;
  }
}
