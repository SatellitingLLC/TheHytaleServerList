"use server";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasSecretKey } from "@/lib/supabase/admin";
import { getSession, requireAdmin } from "@/lib/auth";
import {
  COUNTRY_BY_CODE,
  GAMEMODES,
  EXTRA_TAGS,
  VERSIONS,
} from "@/lib/constants";
import {
  cleanupUnreferencedServerMedia,
  generateUniqueServerSlug,
  parseFaqFields,
  replaceServerFaqs,
  validateDescription,
  type ServerFaqInput,
} from "@/lib/server-form";
import { serverPath } from "@/lib/utils";
import { isHttpUrl, isSafeImageRef } from "@/lib/validation";
import { deliverVotifierVote } from "@/lib/votifier-delivery";
import { normalizeVoterAddress } from "@/lib/votifier";
import { parseVotifierForm } from "@/lib/votifier-form";
import type { ActionState } from "@/lib/types";

const ALLOWED_TAGS = new Set([...GAMEMODES.map((g) => g.slug), ...EXTRA_TAGS.map((t) => t.slug)]);
const SERVER_PATH_RE = /^\/server\/[1-9]\d{0,9}\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Canonical detail path submitted by forms: /server/<number>/<slug>. */
function formServerPath(formData: FormData): string | null {
  const raw = String(formData.get("path") ?? "").trim();
  return SERVER_PATH_RE.test(raw) ? raw : null;
}

export type VoteState = {
  ok?: boolean;
  error?: string;
  message?: string;
  monthly_votes?: number;
  total_votes?: number;
  next_vote_at?: string;
};

export type ReviewState = ActionState;

/* -------------------------------------------------------------------------- */
/* Voting                                                                     */
/* -------------------------------------------------------------------------- */

export async function castVoteAction(_prev: VoteState, formData: FormData): Promise<VoteState> {
  const serverId = String(formData.get("server_id") ?? "");
  const path = formServerPath(formData);
  const username = String(formData.get("username") ?? "").trim();

  if (username.length < 2 || username.length > 32) {
    return { ok: false, error: "Enter a valid Hytale username (2–32 characters)." };
  }

  if (!hasSecretKey()) {
    console.error("Voting unavailable: SUPABASE_SECRET_KEY is not configured.");
    return { ok: false, error: "Voting is temporarily unavailable." };
  }

  const hdrs = await headers();
  const realIp = hdrs.get("x-real-ip")?.trim();
  const forwardedFor = hdrs.get("x-forwarded-for");
  const forwardedHops = forwardedFor
    ? forwardedFor.split(",").map((hop) => hop.trim()).filter(Boolean)
    : [];
  const clientIp = realIp || forwardedHops[forwardedHops.length - 1] || "local";
  const pepper =
    process.env.VOTE_HASH_PEPPER ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "hytale-list-vote";
  const ipHash = createHmac("sha256", pepper).update(clientIp).digest("hex");

  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch (error) {
    console.error("Voting unavailable: could not initialise the secret-key client.", error);
    return { ok: false, error: "Voting is temporarily unavailable." };
  }

  const { data, error } = await supabase.rpc("cast_vote", {
    p_server_id: serverId,
    p_voter_name: username,
    p_ip_hash: ipHash,
  });

  if (error) {
    console.error("cast_vote RPC failed:", error);
    return { ok: false, error: "Could not record your vote right now. Please try again in a moment." };
  }

  const result = data as {
    ok: boolean;
    message: string;
    monthly_votes?: number;
    total_votes?: number;
    next_vote_at?: string;
  };

  if (path) {
    revalidatePath(path);
    revalidatePath(`${path}/vote`);
    revalidatePath("/servers");
    revalidatePath("/");
  }

  if (!result.ok) {
    return { ok: false, error: result.message, next_vote_at: result.next_vote_at };
  }

  // Push the successful vote to the server's Votifier listener after the
  // response is sent. Delivery is single-attempt and never affects the vote.
  const voterAddress = normalizeVoterAddress(clientIp);
  after(async () => {
    await deliverVotifierVote({ serverId, username, address: voterAddress });
  });

  return {
    ok: true,
    message: result.message,
    monthly_votes: result.monthly_votes,
    total_votes: result.total_votes,
  };
}

/* -------------------------------------------------------------------------- */
/* Reviews                                                                    */
/* -------------------------------------------------------------------------- */

export async function submitReviewAction(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const session = await getSession();
  if (!session) return { error: "Please sign in to leave a review." };

  const serverId = String(formData.get("server_id") ?? "");
  const path = formServerPath(formData);
  const rating = Number(formData.get("rating") ?? 0);
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (!serverId) return { error: "Server not found." };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Choose a rating between 1 and 5 stars." };
  if (title.length > 120) return { error: "Keep your review title under 120 characters." };
  if (body.length < 10) return { error: "Share at least a sentence or two (10+ characters) so your review is useful." };
  if (body.length > 2000) return { error: "Reviews can be at most 2,000 characters." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Your session expired. Please sign in again and retry." };

  const { error } = await supabase.from("reviews").insert({
    server_id: serverId,
    user_id: user.id,
    author_name: session.profile?.display_name || session.profile?.username || "Player",
    rating,
    title: title || null,
    body,
  });

  if (error) {
    if (error.code === "23505") return { error: "You have already reviewed this server. Delete your existing review to write a new one." };
    if (error.code === "42501" || error.message.toLowerCase().includes("row-level security")) {
      return { error: "Your account does not have permission to review this server." };
    }
    return { error: "Could not publish your review right now. Please try again." };
  }

  if (path) {
    revalidatePath(path);
    revalidatePath("/servers");
    revalidatePath("/");
  }
  return { ok: true, message: "Review published — thank you for sharing your experience!" };
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  const session = await getSession();
  if (!session) redirect("/login");

  const reviewId = String(formData.get("review_id") ?? "");
  const path = formServerPath(formData);
  if (!reviewId) return;

  const supabase = await createClient();
  await supabase.from("reviews").delete().eq("id", reviewId);

  if (path) {
    revalidatePath(path);
  }
  revalidatePath("/account");
  revalidatePath("/servers");
  revalidatePath("/admin");
}

/* -------------------------------------------------------------------------- */
/* Favorites                                                                  */
/* -------------------------------------------------------------------------- */

export async function toggleFavoriteAction(formData: FormData): Promise<void> {
  const session = await getSession();
  const serverId = String(formData.get("server_id") ?? "");
  const path = formServerPath(formData);
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(path ?? "/account")}`);
  }
  if (!serverId) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("favorites")
    .select("server_id")
    .eq("user_id", session.user.id)
    .eq("server_id", serverId)
    .maybeSingle();

  if (existing) {
    await supabase.from("favorites").delete().eq("user_id", session.user.id).eq("server_id", serverId);
  } else {
    await supabase.from("favorites").insert({ user_id: session.user.id, server_id: serverId });
  }

  if (path) revalidatePath(path);
  revalidatePath("/account");
  revalidatePath("/servers");
}

/* -------------------------------------------------------------------------- */
/* Lightweight counters                                                       */
/* -------------------------------------------------------------------------- */

export async function recordServerJoinAction(slug: string): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("record_server_join", { p_slug: slug });
  return typeof data === "number" ? data : 0;
}

export async function incrementServerViewAction(slug: string): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("increment_server_view", { p_slug: slug });
}

/* -------------------------------------------------------------------------- */
/* Admin: server create / update / delete                                     */
/* -------------------------------------------------------------------------- */

export async function saveServerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (id && !UUID_RE.test(id)) return { error: "Server listing not found." };
  const name = String(formData.get("name") ?? "").trim();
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
  const featured = formData.get("featured") === "on";
  const sponsored = formData.get("sponsored") === "on";
  const published = formData.get("published") === "on";
  const rawServerNumber = String(formData.get("server_number") ?? "").trim();
  const formServerNumber = /^[1-9]\d{0,9}$/.test(rawServerNumber) ? Number.parseInt(rawServerNumber, 10) : null;

  if (name.length < 2 || name.length > 60) return { error: "Server name must be 2–60 characters." };
  if (!ip || /\s/.test(ip) || ip.length > 120) return { error: "Enter a valid hostname or IP address (no spaces)." };
  const port = portRaw ? Number(portRaw) : null;
  if (port !== null && (!Number.isInteger(port) || port < 1 || port > 65535)) return { error: "Port must be a whole number between 1 and 65535, or left blank." };
  if (tagline.length < 4 || tagline.length > 280) return { error: "Tagline must be 4–280 characters." };
  const descriptionError = validateDescription(description);
  if (descriptionError) return { error: descriptionError };
  if (bannerUrl && !isSafeImageRef(bannerUrl)) return { error: "Banner must be a site path (starting with /) or an http(s) URL." };
  if (iconUrl && !isSafeImageRef(iconUrl)) return { error: "Icon must be a site path (starting with /) or an http(s) URL." };
  const country = COUNTRY_BY_CODE.get(countryCode);
  if (!country) return { error: "Choose a valid country." };
  if (!VERSIONS.includes(version)) return { error: "Choose a supported Hytale version." };
  if (!["online", "offline"].includes(status)) return { error: "Status must be online or offline." };
  if (tags.length === 0) return { error: "Select at least one gamemode or tag." };
  if (tags.length > 5) return { error: "Select up to 5 gamemodes or tags." };
  if (!Number.isFinite(playersOnline) || playersOnline < 0) return { error: "Players online must be 0 or more." };
  if (!Number.isFinite(maxPlayers) || maxPlayers < 1) return { error: "Max players must be at least 1." };
  if (playersOnline > 100000 || maxPlayers > 100000) return { error: "Player counts cannot exceed 100,000." };
  if (playersOnline > maxPlayers) return { error: "Players online cannot exceed max players." };
  if (!Number.isFinite(uptime) || uptime < 0 || uptime > 100) return { error: "Uptime must be between 0 and 100." };

  for (const [label, value] of [
    ["Website", websiteUrl],
    ["Discord", discordUrl],
    ["YouTube", youtubeUrl],
    ["X / Twitter", twitterUrl],
    ["Video", videoUrl],
  ] as const) {
    if (value && !isHttpUrl(value)) return { error: `${label} must be a full http(s) URL.` };
  }

  const faqsResult = parseFaqFields(formData);
  if (!faqsResult.ok) return { error: faqsResult.error };
  const faqs: ServerFaqInput[] = faqsResult.value;

  const votifierResult = parseVotifierForm(formData);
  if (!votifierResult.ok) {
    return { error: votifierResult.error, fieldErrors: votifierResult.fieldErrors };
  }
  const votifier = votifierResult.value;

  const supabase = await createClient();
  const now = new Date().toISOString();

  let existing: {
    server_number: number;
    slug: string;
    name: string;
    banner_url: string | null;
    icon_url: string | null;
  } | null = null;
  if (id) {
    const { data: existingRow, error: existingError } = await supabase
      .from("servers")
      .select("server_number, slug, name, banner_url, icon_url")
      .eq("id", id)
      .maybeSingle();
    if (existingError) {
      console.error("Could not load server before save:", existingError.code ?? "database error");
      return { error: "Could not load server. Please try again." };
    }
    existing = existingRow ?? null;
  }

  let slug: string;
  try {
    if (existing && existing.name === name) {
      slug = existing.slug;
    } else {
      slug = await generateUniqueServerSlug(supabase, name, { excludeId: id || null });
    }
  } catch (error) {
    console.error("Could not generate server slug:", error instanceof Error ? error.message : "unknown error");
    return { error: "Could not save server: a unique URL could not be generated. Please try again." };
  }

  const payload = {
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
    featured,
    sponsored,
    published,
    updated_at: now,
  };

  let savedServerId: string | null = null;

  if (id) {
    const { error } = await supabase.from("servers").update(payload).eq("id", id);
    if (error) {
      if (error.code === "23505") return { error: "Could not save server: the generated URL is already in use. Please try again." };
      console.error("Could not update server:", error.code ?? "database error");
      return { error: "Could not save server. Please try again." };
    }
    if (existing) {
      savedServerId = id;
      const newPath = serverPath({ server_number: existing.server_number, slug });
      revalidatePath(newPath);
      revalidatePath(`${newPath}/vote`);
      if (existing.slug !== slug) {
        const oldPath = serverPath(existing);
        revalidatePath(oldPath);
        revalidatePath(`${oldPath}/vote`);
      }

      const staleMediaUrls = [
        existing.banner_url !== payload.banner_url ? existing.banner_url : null,
        existing.icon_url !== payload.icon_url ? existing.icon_url : null,
      ];
      if (hasSecretKey() && staleMediaUrls.some(Boolean)) {
        try {
          await cleanupUnreferencedServerMedia(createAdminClient(), staleMediaUrls);
        } catch (error) {
          console.error(
            "Could not clean up replaced server media:",
            error instanceof Error ? error.message : "unknown error",
          );
        }
      }
    } else if (formServerNumber) {
      const newPath = serverPath({ server_number: formServerNumber, slug });
      revalidatePath(newPath);
      revalidatePath(`${newPath}/vote`);
    }
  } else {
    const { data: created, error } = await supabase
      .from("servers")
      .insert({
        ...payload,
        owner_id: session.user.id,
      })
      .select("id, server_number, slug")
      .single();
    if (error) {
      if (error.code === "23505") return { error: "Could not create server: the generated URL is already in use. Please try again." };
      console.error("Could not create server:", error.code ?? "database error");
      return { error: "Could not create server. Please try again." };
    }
    if (created) {
      savedServerId = created.id;
      const newPath = serverPath(created);
      revalidatePath(newPath);
      revalidatePath(`${newPath}/vote`);
    }
  }

  if (savedServerId) {
    const { error: votifierError } = await supabase.from("server_votifier_configs").upsert(
      {
        server_id: savedServerId,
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
    if (votifierError) {
      console.error("Could not save Votifier config:", votifierError.code ?? "database error");
      return {
        error: "Server saved, but the Votifier settings could not be saved. Please try again.",
      };
    }

    const faqError = await replaceServerFaqs(supabase, savedServerId, faqs);
    if (faqError) {
      return { error: "Server saved, but the FAQ could not be saved. Please try again." };
    }
  }

  revalidatePath("/");
  revalidatePath("/servers");
  revalidatePath("/admin");
  revalidatePath("/admin/servers");
  redirect(`/admin/servers?saved=${id ? "updated" : "created"}`);
}

export async function deleteServerAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/servers");
  const id = String(formData.get("id") ?? "");
  const path = formServerPath(formData);
  if (!id) return;

  const supabase = await createClient();
  const { data: deleted, error: deleteError } = await supabase
    .from("servers")
    .delete()
    .eq("id", id)
    .select("banner_url, icon_url");

  if (deleteError) {
    console.error("Could not delete server:", deleteError.code ?? "database error");
  } else if (deleted && deleted.length > 0 && hasSecretKey()) {
    const deletedMediaUrls = deleted.flatMap((row) => [row.banner_url, row.icon_url]);
    if (deletedMediaUrls.some(Boolean)) {
      try {
        await cleanupUnreferencedServerMedia(createAdminClient(), deletedMediaUrls);
      } catch (error) {
        console.error(
          "Could not clean up deleted server media:",
          error instanceof Error ? error.message : "unknown error",
        );
      }
    }
  }

  revalidatePath("/");
  revalidatePath("/servers");
  revalidatePath("/admin");
  revalidatePath("/admin/servers");
  if (path) revalidatePath(path);
  redirect("/admin/servers?deleted=1");
}
