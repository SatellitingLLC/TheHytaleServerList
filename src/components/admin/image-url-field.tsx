"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { SERVER_IMAGE_MAX_BYTES, type ServerImageKind } from "@/lib/constants";
import { uploadMediaFile, uploadServerImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

const SERVER_UPLOAD_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";
const MEDIA_UPLOAD_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/avif";
const SERVER_UPLOAD_MAX_MB = Math.round(SERVER_IMAGE_MAX_BYTES / (1024 * 1024));

export function ImageUrlField({
  name,
  label,
  defaultValue,
  hint,
  aspect = "banner",
  folder = "uploads",
  placeholder,
  uploadKind,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  hint?: string;
  aspect?: "banner" | "icon" | "cover";
  folder?: string;
  placeholder?: string;
  uploadKind?: ServerImageKind;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const publicUrl = uploadKind
        ? await uploadServerImage(file, uploadKind)
        : await uploadMediaFile(file, folder);
      setUrl(publicUrl);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={`${name}-url`} className="text-sm font-bold">
          {label}
        </label>
        {url && (
          <button
            type="button"
            onClick={() => setUrl("")}
            aria-label={`Remove ${label}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-error hover:underline"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" /> Remove
          </button>
        )}
      </div>

      <div
        className={cn(
          "grid gap-3",
          aspect === "banner" ? "sm:grid-cols-[15rem_minmax(0,1fr)]" : "sm:grid-cols-[9.5rem_minmax(0,1fr)]",
        )}
      >
        <div
          className={cn(
            "surface-soft flex items-center justify-center overflow-hidden rounded-2xl border border-dashed border-base-content/15",
            aspect === "banner"
              ? "aspect-[468/60] self-start"
              : aspect === "cover"
                ? "aspect-[16/9] sm:aspect-auto sm:h-24"
                : "aspect-square sm:aspect-auto sm:h-24",
          )}
        >
          {url ? (
            <img
              src={url}
              alt={`${label} preview`}
              className={cn("h-full w-full", aspect === "icon" ? "object-contain p-2" : "object-cover")}
            />
          ) : (
            <span className="flex flex-col items-center gap-1 text-base-content/65">
              <ImagePlus className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] font-bold uppercase tracking-wider">No image</span>
            </span>
          )}
        </div>

        <div className="min-w-0 space-y-2">
          <input
            id={`${name}-url`}
            type="text"
            name={name}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder={placeholder ?? "https://… or upload an image"}
            className="input input-bordered w-full rounded-xl text-sm"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={uploadKind ? SERVER_UPLOAD_ACCEPT : MEDIA_UPLOAD_ACCEPT}
              className="hidden"
              onChange={(event) => void handleFile(event.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
              {uploading ? "Uploading…" : "Upload image"}
            </button>
            <span className="text-[11px] text-base-content/65">
              {uploadKind
                ? `PNG, JPG, WebP or GIF · max ${SERVER_UPLOAD_MAX_MB} MB · validated and re-encoded to WebP`
                : "PNG, JPG, WebP, GIF, SVG or AVIF · max 10 MB"}
            </span>
          </div>
          {error && (
            <p className="text-xs font-semibold text-error" role="alert">
              {error}
            </p>
          )}
          {hint && <p className="text-[11px] leading-relaxed text-base-content/65">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
