"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { COUNTRY_BY_CODE, EXTRA_TAGS, GAMEMODES, VERSIONS } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { serverPath, slugify } from "@/lib/utils";
import { isHttpUrl, isSafeImageRef } from "@/lib/validation";
import { parseVotifierForm, type VotifierFormConfig } from "@/lib/votifier-form";
import type { ActionState } from "@/lib/types";

const ALLOWED_TAGS = new Set([...GAMEMODES.map((gameMode) => gameMode.slug), ...EXTRA_TAGS.map((tag) => tag.slug)]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_DISPLAY_PLAYERS = 100000;

type OwnerServerFields = {
  slug: string;
  name: string;
  ip: string;
  port: number | null;
  tagline: string;
  description: string;
  banner_url: string | null;
  icon_url: string | null;
  country_code: string;
  country_name: string;
  version: string;
  tags: string[];
  status: string;
  players_online: number;
  max_players: number;
  uptime: number;
  website_url: string | null;
  discord_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  video_url: string | null;
  faq_enabled: boolean;
};

function parseOwnerServerForm(formData: FormData): { ok: true; value: OwnerServerFields } | { ok: false; error: string } {
  const name = String(formData.get("name") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug = slugify(rawSlug || name);
  const ip = String(formData.get("ip") ?? "").trim();
  const portRaw = String(formData.get("port") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const bannerUrl = String(formData.get("banner_url") ?? "").trim();
  const iconUrl = String(formData.get("icon_url") ?? "").trim();
  const countryCode = String(formData.get("country_code") ?? "").trim().toUpperCase();
  const version = String(formData.get("version") ?? "").trim();
  const status = String(formData.get("status") ?? "online");
  const tags = [...new Set(formData.getAll("tags").map(String).filter((tag) => ALLOWED_TAGS.has(tag)))];
  const playersOnline = Number(formData.get("players_online") ?? 0);
  const maxPlayers = Number(formData.get("max_players") ?? 100);
  const uptimeRaw = String(formData.get("uptime") ?? "").trim();
  const uptime = uptimeRaw === "" ? 100 : Number(uptimeRaw);
  const websiteUrl = String(formData.get("website_url") ?? "").trim();
  const discordUrl = String(formData.get("discord_url") ?? "").trim();
  const youtubeUrl = String(formData.get("youtube_url") ?? "").trim();
  const twitterUrl = String(formData.get("twitter_url") ?? "").trim();
  const videoUrl = String(formData.get("video_url") ?? "").trim();
  const faqEnabled = formData.get("faq_enabled") === "on";

  if (name.length < 2 || name.length > 60) return { ok: false, error: "Server name must be 2–60 characters." };
  if (slug.length > 80) return { ok: false, error: "Slug must be 80 characters or fewer." };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, error: "Slug may only contain lowercase letters, numbers and single hyphens." };
  }
  if (slug === "vote" || slug === "add") {
    return { ok: false, error: 'The slugs "vote" and "add" are reserved. Choose a different slug.' };
  }
  if (!ip || /\s/.test(ip) || ip.length > 120) {
    return { ok: false, error: "Enter a valid hostname or IP address (no spaces)." };
  }
  const port = portRaw ? Number(portRaw) : null;
  if (port !== null && (!Number.isInteger(port) || port < 1 || port > 65535)) {
    return { ok: false, error: "Port must be a whole number between 1 and 65535, or left blank." };
  }
  if (tagline.length < 4 || tagline.length > 280) return { ok: false, error: "Tagline must be 4–280 characters." };
  if (description.length > 20000) return { ok: false, error: "Description is too long (20,000 character limit)." };
  if (bannerUrl && !isSafeImageRef(bannerUrl)) {
    return { ok: false, error: "Banner must be a site path (starting with /) or an http(s) URL." };
  }
  if (iconUrl && !isSafeImageRef(iconUrl)) {
    return { ok: false, error: "Icon must be a site path (starting with /) or an http(s) URL." };
  }
  const country = COUNTRY_BY_CODE.get(countryCode);
  if (!country) return { ok: false, error: "Choose a valid country." };
  if (!VERSIONS.includes(version)) return { ok: false, error: "Choose a supported Hytale version." };
  if (!["online", "offline"].includes(status)) return { ok: false, error: "Status must be online or offline." };
  if (tags.length === 0) return { ok: false, error: "Select at least one gamemode or tag." };
  if (tags.length > 5) return { ok: false, error: "Select up to 5 gamemodes or tags." };
  if (!Number.isFinite(playersOnline) || playersOnline < 0) return { ok: false, error: "Players online must be 0 or more." };
  if (!Number.isFinite(maxPlayers) || maxPlayers < 1) return { ok: false, error: "Max players must be at least 1." };
  if (playersOnline > MAX_DISPLAY_PLAYERS || maxPlayers > MAX_DISPLAY_PLAYERS) {
    return { ok: false, error: `Player counts cannot exceed ${MAX_DISPLAY_PLAYERS.toLocaleString("en-US")}.` };
  }
  if (playersOnline > maxPlayers) return { ok: false, error: "Players online cannot exceed max players." };
  if (!Number.isFinite(uptime) || uptime < 0 || uptime > 100) return { ok: false, error: "Uptime must be between 0 and 100." };

  for (const [label, value] of [
    ["Website", websiteUrl],
    ["Discord", discordUrl],
    ["YouTube", youtubeUrl],
    ["X / Twitter", twitterUrl],
    ["Video", videoUrl],
  ] as const) {
    if (value && !isHttpUrl(value)) return { ok: false, error: `${label} must be a full http(s) URL.` };
  }

  return {
    ok: true,
    value: {
      slug,
      name,
      ip,
      port,
      tagline,
      description,
      banner_url: bannerUrl || null,
      icon_url: iconUrl || null,
      country_code: country.code,
      country_name: country.name,
      version,
      tags,
      status,
      players_online: Math.round(playersOnline),
      max_players: Math.round(maxPlayers),
      uptime: Math.round(uptime * 100) / 100,
      website_url: websiteUrl || null,
      discord_url: discordUrl || null,
      youtube_url: youtubeUrl || null,
      twitter_url: twitterUrl || null,
      video_url: videoUrl || null,
      faq_enabled: faqEnabled,
    },
  };
}

function isSlugConflict(error: { code?: string; message?: string; details?: string | null }) {
  if (error.code !== "23505") return false;
  return `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase().includes("slug");
}

function revalidateServerListing(path: string | null) {
  revalidatePath("/");
  revalidatePath("/servers");
  revalidatePath("/stats");
  revalidatePath("/manage/servers");
  revalidatePath("/account");
  revalidatePath("/admin/servers");
  if (path) {
    revalidatePath(path);
    revalidatePath(`${path}/vote`);
  }
}

async function upsertVotifierConfig(
  supabase: ReturnType<typeof createAdminClient>,
  serverId: string,
  votifier: VotifierFormConfig,
  now: string,
): Promise<string | null> {
  const { error } = await supabase.from("server_votifier_configs").upsert(
    {
      server_id: serverId,
      enabled: votifier.enabled,
      protocol: votifier.protocol,
      host: votifier.host,
      port: votifier.port,
      public_key: votifier.publicKey,
      token: votifier.token,
      updated_at: now,
    },
    { onConflict: "server_id" },
  );
  if (error) {
    console.error("Could not save Votifier config:", error.code ?? "database error");
    return "Your listing was saved, but the Votifier settings could not be saved. Please try again.";
  }
  return null;
}

export async function saveOwnServerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) return { error: "Please sign in to manage server listings." };

  const id = String(formData.get("id") ?? "").trim();
  if (id && !UUID_RE.test(id)) return { error: "Server listing not found." };

  const parsed = parseOwnerServerForm(formData);
  if (!parsed.ok) return { error: parsed.error };

  const votifierResult = parseVotifierForm(formData);
  if (!votifierResult.ok) {
    return { error: votifierResult.error, fieldErrors: votifierResult.fieldErrors };
  }
  const votifier = votifierResult.value;

  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch (error) {
    console.error("Server listing unavailable: could not initialise the secret-key client.", error);
    return { error: "Server listings are temporarily unavailable. Please try again later." };
  }

  const now = new Date().toISOString();
  const listingFields = { ...parsed.value, updated_at: now, last_ping_at: now };

  if (id) {
    const { data: existing, error: existingError } = await supabase
      .from("servers")
      .select("owner_id, server_number, slug")
      .eq("id", id)
      .maybeSingle();

    if (existingError) return { error: "Could not load your server listing. Please try again." };
    if (!existing || existing.owner_id !== session.user.id) return { error: "Server listing not found." };

    const { error } = await supabase
      .from("servers")
      .update(listingFields)
      .eq("id", id)
      .eq("owner_id", session.user.id);

    if (error) {
      console.error("Could not update server listing:", error.code ?? "database error");
      if (isSlugConflict(error)) return { error: "A server with that slug already exists. Choose a different slug." };
      return { error: "Could not save your server listing. Please try again." };
    }

    const votifierError = await upsertVotifierConfig(supabase, id, votifier, now);
    if (votifierError) return { error: votifierError };

    revalidateServerListing(serverPath({ server_number: existing.server_number, slug: listingFields.slug }));
    if (existing.slug !== listingFields.slug) revalidatePath(serverPath(existing));
    redirect("/manage/servers?saved=updated");
  }

  const { data: created, error } = await supabase
    .from("servers")
    .insert({
      ...listingFields,
      owner_id: session.user.id,
      published: true,
      featured: false,
      sponsored: false,
    })
    .select("id, server_number, slug")
    .single();

  if (error || !created) {
    console.error("Could not create server listing:", error?.code ?? "database error");
    if (error && isSlugConflict(error)) return { error: "A server with that slug already exists. Choose a different slug." };
    return { error: "Could not create your server listing. Please try again." };
  }

  const votifierError = await upsertVotifierConfig(supabase, created.id, votifier, now);
  if (votifierError) return { error: votifierError };

  revalidateServerListing(serverPath(created));
  redirect("/manage/servers?saved=created");
}

export async function deleteOwnServerAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login?next=/manage/servers");

  const id = String(formData.get("id") ?? "").trim();
  if (!UUID_RE.test(id)) redirect("/manage/servers?error=not-found");

  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch (error) {
    console.error("Server listing unavailable: could not initialise the secret-key client.", error);
    redirect("/manage/servers?error=unavailable");
  }

  const { data: existing, error: lookupError } = await supabase
    .from("servers")
    .select("owner_id, server_number, slug")
    .eq("id", id)
    .maybeSingle();

  if (lookupError) redirect("/manage/servers?error=delete-failed");
  if (!existing || existing.owner_id !== session.user.id) redirect("/manage/servers?error=not-found");

  const { data: deleted, error } = await supabase
    .from("servers")
    .delete()
    .eq("id", id)
    .eq("owner_id", session.user.id)
    .select("id");
  if (error || !deleted || deleted.length === 0) redirect("/manage/servers?error=delete-failed");

  revalidateServerListing(serverPath(existing));
  redirect("/manage/servers?deleted=1");
}
