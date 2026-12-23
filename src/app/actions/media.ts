"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { isSafeImageRef } from "@/lib/validation";
import type { ActionState, MediaType } from "@/lib/types";

const MEDIA_TYPES: MediaType[] = ["banner", "icon", "wallpaper", "promo"];

export async function saveMediaAssetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await requireAdmin("/admin/media");
  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const type = String(formData.get("type") ?? "banner") as MediaType;
  const url = String(formData.get("url") ?? "").trim();
  const thumbnailUrl = String(formData.get("thumbnail_url") ?? "").trim();
  const widthRaw = String(formData.get("width") ?? "").trim();
  const heightRaw = String(formData.get("height") ?? "").trim();
  const rawTags = String(formData.get("tags") ?? "");
  const featured = formData.get("featured") === "on";

  if (title.length < 2 || title.length > 120) return { error: "Title must be 2–120 characters." };
  if (description.length > 600) return { error: "Description can be at most 600 characters." };
  if (!MEDIA_TYPES.includes(type)) return { error: "Choose a valid asset type." };
  if (!url || !isSafeImageRef(url)) return { error: "Asset URL is required and must be a site path or http(s) URL." };
  if (thumbnailUrl && !isSafeImageRef(thumbnailUrl)) return { error: "Thumbnail URL must be a site path or http(s) URL." };

  const width = widthRaw ? Number(widthRaw) : null;
  const height = heightRaw ? Number(heightRaw) : null;
  if (width !== null && (!Number.isInteger(width) || width < 1 || width > 20000)) return { error: "Width must be a whole number between 1 and 20,000." };
  if (height !== null && (!Number.isInteger(height) || height < 1 || height > 20000)) return { error: "Height must be a whole number between 1 and 20,000." };

  const tags = [
    ...new Set(
      rawTags
        .split(",")
        .map((tag) => slugify(tag.trim()))
        .filter(Boolean)
        .slice(0, 12),
    ),
  ];

  const payload = {
    title,
    description,
    type,
    url,
    thumbnail_url: thumbnailUrl || null,
    width,
    height,
    tags,
    featured,
  };

  const supabase = await createClient();

  if (id) {
    const { error } = await supabase.from("media_assets").update(payload).eq("id", id);
    if (error) {
      console.error("Could not update media asset:", error.code ?? "database error");
      return { error: "Could not update asset. Please try again." };
    }
  } else {
    const { error } = await supabase.from("media_assets").insert({
      ...payload,
      created_by: session.user.id,
    });
    if (error) {
      console.error("Could not create media asset:", error.code ?? "database error");
      return { error: "Could not create asset. Please try again." };
    }
  }

  revalidatePath("/media");
  revalidatePath("/admin/media");
  redirect(`/admin/media?saved=${id ? "updated" : "created"}`);
}

export async function deleteMediaAssetAction(formData: FormData): Promise<void> {
  await requireAdmin("/admin/media");
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("media_assets").delete().eq("id", id);

  revalidatePath("/media");
  revalidatePath("/admin/media");
  redirect("/admin/media?deleted=1");
}

export async function trackMediaDownloadAction(id: string): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("increment_media_download", { p_id: id });
  return typeof data === "number" ? data : 0;
}
