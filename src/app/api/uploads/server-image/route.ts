import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { SERVER_IMAGE_MAX_BYTES } from "@/lib/constants";
import { ImageValidationError, processServerImage } from "@/lib/image-validation";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MULTIPART_BYTES = SERVER_IMAGE_MAX_BYTES + 512 * 1024;

function jsonError(error: string, status: number) {
  return NextResponse.json(
    { ok: false, error },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let originHost: string;
  try {
    originHost = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = (forwardedHost || request.headers.get("host") || new URL(request.url).host).toLowerCase();
  return originHost === host;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonError("Cross-origin uploads are not allowed.", 403);
  }

  const session = await getSession();
  if (!session) {
    return jsonError("Please sign in to upload images.", 401);
  }

  const contentType = (request.headers.get("content-type") ?? "").toLowerCase();
  if (!contentType.startsWith("multipart/form-data")) {
    return jsonError("Upload must be sent as multipart form data.", 415);
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader === null || !contentLengthHeader.trim()) {
    return jsonError("Upload requests must include a Content-Length header.", 411);
  }
  const contentLength = Number(contentLengthHeader.trim());
  if (!Number.isFinite(contentLength) || contentLength < 0) {
    return jsonError("Invalid upload request.", 400);
  }
  if (contentLength > MAX_MULTIPART_BYTES) {
    return jsonError("That image is larger than 5 MB. Please compress it and try again.", 413);
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Could not read the upload. Please try again.", 400);
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return jsonError("Choose an image file to upload.", 400);
  }

  const kindValue = formData.get("kind");
  const kind = typeof kindValue === "string" ? kindValue : "";
  if (kind !== "banner" && kind !== "icon") {
    return jsonError("Choose banner or icon for the image upload.", 400);
  }

  if (file.size === 0) {
    return jsonError("That image file is empty.", 400);
  }
  if (file.size > SERVER_IMAGE_MAX_BYTES) {
    return jsonError("That image is larger than 5 MB. Please compress it and try again.", 413);
  }

  let buffer: Buffer;
  try {
    buffer = Buffer.from(await file.arrayBuffer());
  } catch {
    return jsonError("Could not read the upload. Please try again.", 400);
  }
  if (buffer.byteLength > SERVER_IMAGE_MAX_BYTES) {
    return jsonError("That image is larger than 5 MB. Please compress it and try again.", 413);
  }

  let processed;
  try {
    processed = await processServerImage(buffer, kind);
  } catch (error) {
    if (error instanceof ImageValidationError) {
      return jsonError(error.message, 400);
    }
    console.error("Server image validation failed unexpectedly.");
    return jsonError("That image could not be processed. Please try a different image.", 500);
  }

  let supabase: ReturnType<typeof createAdminClient>;
  try {
    supabase = createAdminClient();
  } catch (error) {
    console.error("Server image upload unavailable: could not initialise the secret-key client.", error);
    return jsonError("Image uploads are temporarily unavailable. Please try again later.", 503);
  }

  const path = `servers/${session.user.id}/${kind}-${randomUUID()}.${processed.extension}`;
  const { error: uploadError } = await supabase.storage.from("server-media").upload(path, processed.buffer, {
    contentType: processed.contentType,
    cacheControl: "31536000",
    upsert: false,
  });

  if (uploadError) {
    console.error("Server image upload storage error:", uploadError.message);
    return jsonError("Could not save your image. Please try again.", 500);
  }

  const { data: publicUrlData } = supabase.storage.from("server-media").getPublicUrl(path);
  if (!publicUrlData?.publicUrl) {
    console.error("Server image upload did not return a public URL.");
    return jsonError("Could not save your image. Please try again.", 500);
  }

  return NextResponse.json(
    { ok: true, url: publicUrlData.publicUrl },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}
