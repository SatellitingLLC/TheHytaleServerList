import "server-only";
import sharp, { type Metadata } from "sharp";
import { SERVER_IMAGE_MAX_BYTES, SERVER_IMAGE_MAX_SIDE, type ServerImageKind } from "@/lib/constants";

const MAX_INPUT_PIXELS = 40_000_000;
const ALLOWED_FORMATS = ["png", "jpeg", "webp", "gif"] as const;
type AllowedFormat = (typeof ALLOWED_FORMATS)[number];

const BANNER_MAX_WIDTH = 1600;
const BANNER_WEBP_QUALITY = 82;
const ICON_SIZE = 512;
const ICON_WEBP_QUALITY = 86;

export type ProcessedServerImage = {
  buffer: Buffer;
  contentType: "image/webp";
  extension: "webp";
  width: number;
  height: number;
};

/** User-safe validation/processing failure. */
export class ImageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageValidationError";
  }
}

function hasBytes(buffer: Buffer, bytes: number[], offset = 0): boolean {
  if (buffer.length < offset + bytes.length) return false;
  return bytes.every((byte, index) => buffer[offset + index] === byte);
}

function detectMagicFormat(buffer: Buffer): AllowedFormat | null {
  if (hasBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (hasBytes(buffer, [0xff, 0xd8, 0xff])) return "jpeg";
  const gifSignature = buffer.length >= 6 ? buffer.subarray(0, 6).toString("ascii") : "";
  if (gifSignature === "GIF87a" || gifSignature === "GIF89a") return "gif";
  if (buffer.length >= 12 && buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return "webp";
  }
  return null;
}

function looksLikeSvg(buffer: Buffer): boolean {
  const head = buffer
    .subarray(0, 1024)
    .toString("utf8")
    .replace(/^\uFEFF/, "")
    .trimStart()
    .toLowerCase();
  if (head.startsWith("<svg")) return true;
  return head.startsWith("<?xml") && head.includes("<svg");
}

function isAllowedFormat(format: string | undefined): format is AllowedFormat {
  return Boolean(format) && (ALLOWED_FORMATS as readonly string[]).includes(format as string);
}

/**
 * Validates an uploaded server banner/icon image and re-encodes it to WebP
 * with sharp. This is strict format/dimension validation plus a full
 * decode/re-encode that strips metadata and embedded payloads; it is not an
 * antivirus scanner and should not be described as one.
 */
export async function processServerImage(
  input: Buffer,
  kind: ServerImageKind,
): Promise<ProcessedServerImage> {
  if (kind !== "banner" && kind !== "icon") {
    throw new ImageValidationError("Choose banner or icon for the image upload.");
  }
  if (!input || input.byteLength === 0) {
    throw new ImageValidationError("That image file is empty.");
  }
  if (input.byteLength > SERVER_IMAGE_MAX_BYTES) {
    throw new ImageValidationError("That image is larger than 5 MB. Please compress it and try again.");
  }

  if (looksLikeSvg(input)) {
    throw new ImageValidationError("SVG images are not supported. Upload a PNG, JPEG, WebP or GIF image.");
  }

  const magicFormat = detectMagicFormat(input);
  if (!magicFormat) {
    throw new ImageValidationError("Unsupported image format. Upload a PNG, JPEG, WebP or GIF image.");
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(input, { failOn: "error", limitInputPixels: MAX_INPUT_PIXELS }).metadata();
  } catch {
    throw new ImageValidationError("That file is not a valid or readable image.");
  }

  if (!isAllowedFormat(metadata.format) || metadata.format !== magicFormat) {
    throw new ImageValidationError("Unsupported image format. Upload a PNG, JPEG, WebP or GIF image.");
  }
  if ((metadata.pages ?? 1) > 1) {
    throw new ImageValidationError("Animated or multi-page images are not supported. Upload a still image.");
  }

  const sourceWidth = metadata.width ?? 0;
  const sourceHeight = metadata.height ?? 0;
  if (sourceWidth <= 0 || sourceHeight <= 0) {
    throw new ImageValidationError("That file is not a valid or readable image.");
  }
  if (sourceWidth > SERVER_IMAGE_MAX_SIDE || sourceHeight > SERVER_IMAGE_MAX_SIDE) {
    throw new ImageValidationError(
      `Image dimensions are too large. The maximum is ${SERVER_IMAGE_MAX_SIDE.toLocaleString("en-US")} pixels per side.`,
    );
  }
  if (sourceWidth * sourceHeight > MAX_INPUT_PIXELS) {
    throw new ImageValidationError("That image has too many pixels to process. Use a smaller image.");
  }

  try {
    let pipeline = sharp(input, { failOn: "error", limitInputPixels: MAX_INPUT_PIXELS }).rotate();

    if (kind === "banner") {
      pipeline = pipeline.resize({ width: BANNER_MAX_WIDTH, withoutEnlargement: true, fit: "inside" });
    } else {
      pipeline = pipeline.resize({ width: ICON_SIZE, height: ICON_SIZE, fit: "cover", position: "centre" });
    }

    const { data, info } = await pipeline
      .webp({
        quality: kind === "banner" ? BANNER_WEBP_QUALITY : ICON_WEBP_QUALITY,
      })
      .toBuffer({ resolveWithObject: true });

    if (!data || data.length === 0 || info.format !== "webp" || !info.width || !info.height) {
      throw new ImageValidationError("That image could not be processed. Try a different image.");
    }

    return {
      buffer: data,
      contentType: "image/webp",
      extension: "webp",
      width: info.width,
      height: info.height,
    };
  } catch (error) {
    if (error instanceof ImageValidationError) throw error;
    throw new ImageValidationError("That image could not be processed. Try a different PNG, JPEG, WebP or GIF image.");
  }
}
