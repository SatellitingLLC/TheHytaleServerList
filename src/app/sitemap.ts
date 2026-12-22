import type { MetadataRoute } from "next";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { GAMEMODES, ALL_TAGS } from "@/lib/constants";
import { getSiteUrl, getSupabaseEnv } from "@/lib/supabase/env";
import { versionToSlug } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "hourly", priority: 1 },
    { url: `${base}/servers`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/servers/players`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${base}/servers/latest`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/servers/updated`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/find`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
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

  // Static gamemode / tag / version routes
  const taxonomyRoutes: MetadataRoute.Sitemap = [
    ...GAMEMODES.map((mode) => ({
      url: `${base}/gamemode/${mode.slug}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
    ...ALL_TAGS.map((tag) => ({
      url: `${base}/tag/${tag.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
    ...["0.8.3", "0.8.1", "0.8.0", "0.7.7", "0.7.4", "0.7.0", "0.5.7"].map((version) => ({
      url: `${base}/version/${versionToSlug(version)}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
  ];

  try {
    const { url, anonKey } = getSupabaseEnv();
    const supabase = createSupabaseClient<Database>(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [serversRes, postsRes] = await Promise.all([
      supabase.from("servers").select("slug, updated_at, country_name").eq("published", true),
      supabase.from("posts").select("slug, updated_at").eq("published", true),
    ]);

    const servers = (serversRes.data ?? []) as { slug: string; updated_at: string; country_name: string }[];
    const posts = (postsRes.data ?? []) as { slug: string; updated_at: string }[];

    const countryRoutes: MetadataRoute.Sitemap = [...new Set(servers.map((s) => s.country_name))].map((name) => ({
      url: `${base}/country/${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    }));

    const dynamicRoutes: MetadataRoute.Sitemap = [
      ...servers.map((server) => ({
        url: `${base}/server/${server.slug}`,
        lastModified: new Date(server.updated_at),
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...posts.map((post) => ({
        url: `${base}/blog/${post.slug}`,
        lastModified: new Date(post.updated_at),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
    ];

    return [...staticRoutes, ...taxonomyRoutes, ...countryRoutes, ...dynamicRoutes];
  } catch {
    return [...staticRoutes, ...taxonomyRoutes];
  }
}
