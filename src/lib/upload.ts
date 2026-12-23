"use client";

import { createClient } from "@/lib/supabase/client";
import { SERVER_IMAGE_MAX_BYTES, type ServerImageKind } from "@/lib/constants";

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml", "image/avif"];
const MAX_BYTES = 10 * 1024 * 1024;
const SERVER_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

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
    console.error("Media upload failed:", error.message);
    throw new Error("Upload failed. Please try again.");
  }

  const { data } = supabase.storage.from("media").getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Uploads a server banner/icon through the server-side image route, which
 * re-encodes the image to WebP and stores it in the public `server-media`
 * bucket under the signed-in user's folder. Returns the public WebP URL.
 */
export async function uploadServerImage(file: File, kind: ServerImageKind): Promise<string> {
  if (!SERVER_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Unsupported file type. Use PNG, JPG, WebP or GIF.");
  }
  if (file.size === 0) {
    throw new Error("That image file is empty.");
  }
  if (file.size > SERVER_IMAGE_MAX_BYTES) {
    throw new Error("That image is larger than 5 MB. Please compress it and try again.");
  }

  const body = new FormData();
  body.append("file", file);
  body.append("kind", kind);

  let response: Response;
  try {
    response = await fetch("/api/uploads/server-image", {
      method: "POST",
      body,
      credentials: "same-origin",
    });
  } catch {
    throw new Error("Upload failed. Check your connection and try again.");
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string" &&
      payload.error.trim()
        ? payload.error
        : "Upload failed. Please try again.";
    throw new Error(message);
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    !("url" in payload) ||
    typeof payload.url !== "string" ||
    !payload.url
  ) {
    throw new Error("Upload failed. Please try again.");
  }

  return payload.url;
}
