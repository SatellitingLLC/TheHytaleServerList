"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { COUNTRY_BY_CODE, EXTRA_TAGS, GAMEMODES } from "@/lib/constants";
import {
  cleanupUnreferencedServerMedia,
  generateUniqueServerSlug,
  parseFaqFields,
  replaceServerFaqs,
  validateDescription,
  validateOwnerServerImageUrl,
  type ServerFaqInput,
} from "@/lib/server-form";
import { createAdminClient } from "@/lib/supabase/admin";
import { serverPath } from "@/lib/utils";
import { isHttpUrl } from "@/lib/validation";
import { parseVotifierForm, type VotifierFormConfig } from "@/lib/votifier-form";
import type { ActionState } from "@/lib/types";

const ALLOWED_TAGS = new Set([...GAMEMODES.map((gameMode) => gameMode.slug), ...EXTRA_TAGS.map((tag) => tag.slug)]);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type OwnerServerFields = {
  name: string;
  ip: string;
  port: number | null;
  tagline: string;
  description: string;
  banner_url: string;
  icon_url: string;
  country_code: string;
  country_name: string;
  tags: string[];
  website_url: string | null;
  discord_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  video_url: string | null;
};

function parseOwnerServerForm(formData: FormData): { ok: true; value: OwnerServerFields } | { ok: false; error: string } {
  const name = String(formData.get("name") ?? "").trim();
  const ip = String(formData.get("ip") ?? "").trim();
  const portRaw = String(formData.get("port") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const bannerUrl = String(formData.get("banner_url") ?? "").trim();
  const iconUrl = String(formData.get("icon_url") ?? "").trim();
  const countryCode = String(formData.get("country_code") ?? "").trim().toUpperCase();
  const tags = [...new Set(formData.getAll("tags").map(String).filter((tag) => ALLOWED_TAGS.has(tag)))];
  const websiteUrl = String(formData.get("website_url") ?? "").trim();
  const discordUrl = String(formData.get("discord_url") ?? "").trim();
  const youtubeUrl = String(formData.get("youtube_url") ?? "").trim();
  const twitterUrl = String(formData.get("twitter_url") ?? "").trim();
  const videoUrl = String(formData.get("video_url") ?? "").trim();

  if (name.length < 2 || name.length > 60) return { ok: false, error: "Server name must be 2–60 characters." };
  if (!ip || /\s/.test(ip) || ip.length > 120) {
    return { ok: false, error: "Enter a valid hostname or IP address (no spaces)." };
  }
  const port = portRaw ? Number(portRaw) : null;
  if (port !== null && (!Number.isInteger(port) || port < 1 || port > 65535)) {
    return { ok: false, error: "Port must be a whole number between 1 and 65535, or left blank." };
  }
  if (tagline.length < 4 || tagline.length > 280) return { ok: false, error: "Tagline must be 4–280 characters." };
  const descriptionError = validateDescription(description);
  if (descriptionError) return { ok: false, error: descriptionError };
  const country = COUNTRY_BY_CODE.get(countryCode);
  if (!country) return { ok: false, error: "Choose a valid country." };
  if (tags.length === 0) return { ok: false, error: "Select at least one gamemode or tag." };
  if (tags.length > 5) return { ok: false, error: "Select up to 5 gamemodes or tags." };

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
      name,
      ip,
      port,
      tagline,
      description,
      banner_url: bannerUrl,
      icon_url: iconUrl,
      country_code: country.code,
      country_name: country.name,
      tags,
      website_url: websiteUrl || null,
      discord_url: discordUrl || null,
      youtube_url: youtubeUrl || null,
      twitter_url: twitterUrl || null,
      video_url: videoUrl || null,
    },
  };
}

function buildOwnerListingFields(
  fields: OwnerServerFields,
  slug: string,
  bannerUrl: string | null,
  iconUrl: string | null,
  now: string,
) {
  return {
    slug,
    name: fields.name,
    ip: fields.ip,
    port: fields.port,
    tagline: fields.tagline,
    description: fields.description,
    banner_url: bannerUrl,
    icon_url: iconUrl,
    country_code: fields.country_code,
    country_name: fields.country_name,
    tags: fields.tags,
    website_url: fields.website_url,
    discord_url: fields.discord_url,
    youtube_url: fields.youtube_url,
    twitter_url: fields.twitter_url,
    video_url: fields.video_url,
    updated_at: now,
  };
}

function isSlugConflict(error: { code?: string; message?: string; details?: string | null }) {
  if (error.code !== "23505") return false;
  return `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase().includes("slug");
}

function revalidateServerListing(...paths: string[]) {
  revalidatePath("/");
  revalidatePath("/servers");
  revalidatePath("/stats");
  revalidatePath("/manage/servers");
  revalidatePath("/account");
  revalidatePath("/admin/servers");
  for (const path of paths) {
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
  const fields = parsed.value;

  const faqsResult = parseFaqFields(formData);
  if (!faqsResult.ok) return { error: faqsResult.error };
  const faqs: ServerFaqInput[] = faqsResult.value;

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

  const userId = session.user.id;
  const now = new Date().toISOString();

  if (id) {
    const { data: existing, error: existingError } = await supabase
      .from("servers")
      .select("owner_id, server_number, slug, name, banner_url, icon_url")
      .eq("id", id)
      .maybeSingle();

    if (existingError) return { error: "Could not load your server listing. Please try again." };
    if (!existing || existing.owner_id !== userId) return { error: "Server listing not found." };

    const bannerResult = validateOwnerServerImageUrl(fields.banner_url, {
      userId,
      existingValue: existing.banner_url,
      label: "Banner",
    });
    if (!bannerResult.ok) return { error: bannerResult.error };
    const iconResult = validateOwnerServerImageUrl(fields.icon_url, {
      userId,
      existingValue: existing.icon_url,
      label: "Icon",
    });
    if (!iconResult.ok) return { error: iconResult.error };

    let slug: string;
    if (existing.name === fields.name) {
      slug = existing.slug;
    } else {
      try {
        slug = await generateUniqueServerSlug(supabase, fields.name, { excludeId: id });
      } catch (error) {
        console.error("Could not generate server slug:", error instanceof Error ? error.message : "unknown error");
        return { error: "Could not save your server listing. Please try again." };
      }
    }

    const listingFields = buildOwnerListingFields(fields, slug, bannerResult.value, iconResult.value, now);
    const { error } = await supabase
      .from("servers")
      .update(listingFields)
      .eq("id", id)
      .eq("owner_id", userId);

    if (error) {
      console.error("Could not update server listing:", error.code ?? "database error");
      if (isSlugConflict(error)) {
        return { error: "Could not save your server listing because its URL is already in use. Please try again." };
      }
      return { error: "Could not save your server listing. Please try again." };
    }

    await cleanupUnreferencedServerMedia(supabase, [
      existing.banner_url !== listingFields.banner_url ? existing.banner_url : null,
      existing.icon_url !== listingFields.icon_url ? existing.icon_url : null,
    ]);

    const newPath = serverPath({ server_number: existing.server_number, slug });
    const oldPath = serverPath(existing);
    revalidateServerListing(newPath, ...(existing.slug !== slug ? [oldPath] : []));

    const votifierError = await upsertVotifierConfig(supabase, id, votifier, now);
    if (votifierError) return { error: votifierError };

    const faqError = await replaceServerFaqs(supabase, id, faqs);
    if (faqError) {
      return { error: "Your listing was saved, but the FAQ could not be saved. Please try again." };
    }

    redirect("/manage/servers?saved=updated");
  }

  const bannerResult = validateOwnerServerImageUrl(fields.banner_url, {
    userId,
    existingValue: null,
    label: "Banner",
  });
  if (!bannerResult.ok) return { error: bannerResult.error };
  const iconResult = validateOwnerServerImageUrl(fields.icon_url, {
    userId,
    existingValue: null,
    label: "Icon",
  });
  if (!iconResult.ok) return { error: iconResult.error };

  let slug: string;
  try {
    slug = await generateUniqueServerSlug(supabase, fields.name);
  } catch (error) {
    console.error("Could not generate server slug:", error instanceof Error ? error.message : "unknown error");
    return { error: "Could not create your server listing. Please try again." };
  }

  const listingFields = buildOwnerListingFields(fields, slug, bannerResult.value, iconResult.value, now);
  const { data: created, error } = await supabase
    .from("servers")
    .insert({
      ...listingFields,
      owner_id: userId,
      published: true,
      featured: false,
      sponsored: false,
    })
    .select("id, server_number, slug")
    .single();

  if (error || !created) {
    console.error("Could not create server listing:", error?.code ?? "database error");
    if (error && isSlugConflict(error)) {
      return { error: "Could not create your server listing because its URL is already in use. Please try again." };
    }
    return { error: "Could not create your server listing. Please try again." };
  }

  revalidateServerListing(serverPath(created));

  const votifierError = await upsertVotifierConfig(supabase, created.id, votifier, now);
  if (votifierError) return { error: votifierError };

  const faqError = await replaceServerFaqs(supabase, created.id, faqs);
  if (faqError) {
    return { error: "Your listing was saved, but the FAQ could not be saved. Please try again." };
  }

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
    .select("owner_id, server_number, slug, banner_url, icon_url")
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

  await cleanupUnreferencedServerMedia(supabase, [existing.banner_url, existing.icon_url]);

  revalidateServerListing(serverPath(existing));
  redirect("/manage/servers?deleted=1");
}
