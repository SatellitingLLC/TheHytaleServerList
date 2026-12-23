"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, Upload } from "lucide-react";
import { SERVER_IMAGE_MAX_BYTES, type ServerImageKind } from "@/lib/constants";
import { uploadServerImage } from "@/lib/upload";
import { cn } from "@/lib/utils";

const ACCEPT = "image/png,image/jpeg,image/webp,image/gif";
const MAX_MB = Math.round(SERVER_IMAGE_MAX_BYTES / (1024 * 1024));

/**
 * Upload-only banner/icon field for server owners. The submitted value lives
 * in a hidden input so legacy image URLs stay intact until replaced or removed.
 */
export function ServerImageField({
  name,
  label,
  kind,
  value,
  onChange,
  hint,
}: {
  name: string;
  label: string;
  kind: ServerImageKind;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const publicUrl = await uploadServerImage(file, kind);
      onChange(publicUrl);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function handleRemove() {
    setError(null);
    onChange("");
  }

  return (
    <div>
      <input type="hidden" name={name} value={value} />

      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-bold">{label}</span>
        {value && (
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            aria-label={`Remove ${label}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-error hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" /> Remove
          </button>
        )}
      </div>

      <div
        className={cn(
          "surface-soft flex items-center justify-center overflow-hidden rounded-2xl border border-dashed border-base-content/15",
          kind === "banner" ? "aspect-[468/60] w-full max-w-[468px]" : "aspect-square w-32 sm:w-36",
        )}
      >
        {value ? (
          <img
            src={value}
            alt={`${label} preview`}
            className={cn("h-full w-full", kind === "icon" ? "object-contain p-2" : "object-cover")}
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-base-content/65">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-bold uppercase tracking-wider">No image</span>
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-label={value ? `Replace ${label}` : `Upload ${label}`}
          className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Upload className="h-4 w-4" aria-hidden="true" />
          )}
          {uploading ? "Uploading…" : value ? "Replace image" : "Upload image"}
        </button>
        <span className="text-[11px] text-base-content/65">
          PNG, JPG, WebP or GIF · max {MAX_MB} MB
        </span>
      </div>

      {error && (
        <p className="mt-2 text-xs font-semibold text-error" role="alert">
          {error}
        </p>
      )}

      <p className="mt-2 text-[11px] leading-relaxed text-base-content/55">
        {hint ? `${hint} ` : ""}
        Uploaded images are validated, re-encoded to WebP and stored by the site.
      </p>
    </div>
  );
}
