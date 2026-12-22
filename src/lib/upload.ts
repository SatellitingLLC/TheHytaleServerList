"use client";

import { createClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "image/avif"];
const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Uploads an image to the public `media` Supabase Storage bucket. Storage RLS
 * only allows administrators to write, so regular users cannot upload.
 */
export async function uploadMediaFile(file: File, folder = "uploads"): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Unsupported file type. Use PNG, JPG, WebP, GIF, SVG or AVIF.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("That image is larger than 10 MB. Please compress it and try again.");
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("You need to be signed in as an administrator to upload files.");

  const extension = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "png";
  const path = `${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type,
  });

  if (error) {
    if (error.message.toLowerCase().includes("row-level security") || error.message.toLowerCase().includes("unauthorized")) {
      throw new Error("Only administrators can upload media. Your account does not have permission.");
    }
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}
