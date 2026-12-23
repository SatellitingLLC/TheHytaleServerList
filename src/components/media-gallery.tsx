"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Maximize2,
  X,
} from "lucide-react";
import { trackMediaDownloadAction } from "@/app/actions/media";
import { useAuth } from "@/components/auth-provider";
import { MEDIA_TYPES } from "@/lib/constants";
import type { MediaAssetRow, MediaType } from "@/lib/types";
import { cn, formatDate, formatNumber, slugify } from "@/lib/utils";

type FilterType = "all" | MediaType;

function typeLabel(type: MediaType) {
  return MEDIA_TYPES.find((item) => item.value === type)?.singular ?? type;
}

function fileNameFor(asset: MediaAssetRow) {
  const raw = asset.url.split("?")[0];
  const ext = raw.includes(".") ? raw.split(".").pop() : "png";
  return `${slugify(asset.title) || "hytale-asset"}.${ext}`;
}

export function MediaGallery({ assets, isAdmin = false }: { assets: MediaAssetRow[]; isAdmin?: boolean }) {
  const { session } = useAuth();
  const showAdminTips = isAdmin || Boolean(session?.isAdmin);
  const [activeType, setActiveType] = useState<FilterType>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const filtered = useMemo(
    () => (activeType === "all" ? assets : assets.filter((asset) => asset.type === activeType)),
    [activeType, assets],
  );
  const selected = useMemo(() => assets.find((asset) => asset.id === selectedId) ?? null, [assets, selectedId]);
  const downloadCount = (asset: MediaAssetRow) => counts[asset.id] ?? asset.downloads;

  useEffect(() => {
    if (!selected) return;
    const trigger = triggerRef.current;
    const dialog = dialogRef.current;
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedId(null);
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [selected]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  function handleDownload(asset: MediaAssetRow) {
    // Start the download synchronously inside the click handler so browsers do not
    // treat it as a blocked pop-up after awaiting the analytics action.
    const link = document.createElement("a");
    link.href = asset.url;
    link.download = fileNameFor(asset);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setCounts((prev) => ({ ...prev, [asset.id]: (prev[asset.id] ?? asset.downloads) + 1 }));
    void trackMediaDownloadAction(asset.id)
      .then((next) => {
        if (typeof next === "number") setCounts((prev) => ({ ...prev, [asset.id]: next }));
      })
      .catch(() => undefined);
  }

  async function handleCopyLink(asset: MediaAssetRow) {
    const absolute = /^https?:\/\//.test(asset.url) ? asset.url : `${window.location.origin}${asset.url}`;
    try {
      await navigator.clipboard.writeText(absolute);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = absolute;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedId(asset.id);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopiedId(null), 2000);
  }

  const tabs: { value: FilterType; label: string; count: number }[] = [
    { value: "all", label: "All assets", count: assets.length },
    ...MEDIA_TYPES.map((item) => ({
      value: item.value as FilterType,
      label: item.label,
      count: assets.filter((asset) => asset.type === item.value).length,
    })),
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="surface-soft thin-scroll flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl p-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveType(tab.value)}
              aria-pressed={activeType === tab.value}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors",
                activeType === tab.value
                  ? "bg-primary text-primary-content shadow-[0_10px_22px_-14px_var(--color-primary)]"
                  : "text-base-content/65 hover:bg-base-content/6 hover:text-base-content",
              )}
            >
              {tab.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", activeType === tab.value ? "bg-black/15" : "bg-base-content/8")}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-base-content/65">
          {filtered.length === 0
            ? "Nothing to preview"
            : `${filtered.length} ${filtered.length === 1 ? "asset" : "assets"} · click any card to preview`}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="surface mt-6 rounded-3xl p-12 text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-base-content/40" aria-hidden="true" />
          {assets.length === 0 ? (
            <>
              <h3 className="mt-3 font-display text-xl font-bold">No assets have been added yet</h3>
              <p className="mt-1 text-sm text-base-content/60">
                Check back later for banners, icons, wallpapers, and promotional graphics.
              </p>
            </>
          ) : (
            <>
              <h3 className="mt-3 font-display text-xl font-bold">No assets in this category yet</h3>
              <p className="mt-1 text-sm text-base-content/60">
                Choose another category to see the rest of the kit.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => (
            <article key={asset.id} className="surface card-lift group flex flex-col overflow-hidden rounded-3xl">
              <button
                type="button"
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setSelectedId(asset.id);
                }}
                className={cn(
                  "relative block aspect-[16/9] w-full overflow-hidden text-left",
                  asset.type === "icon" ? "bg-base-200/70" : "bg-base-300/50",
                )}
                aria-label={`Preview ${asset.title}`}
              >
                <img
                  src={asset.thumbnail_url || asset.url}
                  alt={asset.title}
                  loading="lazy"
                  className={cn(
                    "h-full w-full transition-transform duration-700 group-hover:scale-[1.04]",
                    asset.type === "icon" ? "object-contain p-8" : "object-cover",
                  )}
                />
                {asset.type !== "icon" && <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/30" />}
                <span className="chip chip-glass absolute left-3 top-3">
                  {typeLabel(asset.type)}
                </span>
                {asset.featured && (
                  <span className="chip chip-glass absolute right-3 top-3 border-[var(--brand-gold)]/40 text-[var(--brand-gold-soft)]">★ Featured</span>
                )}
                <span className="absolute right-3 bottom-3 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/45 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="mb-1.5 font-display text-lg font-extrabold leading-tight">{asset.title}</h3>
                <p className="clamp-2 text-xs leading-relaxed text-base-content/62">{asset.description}</p>
                {asset.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {asset.tags.slice(0, 4).map((tag) => (
                      <span key={tag} className="chip !px-2 !py-0.5 !text-[10px]">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-base-content/8 pt-3.5 mt-4">
                  <span className="text-[11px] font-semibold text-base-content/65">
                    {asset.width && asset.height ? `${asset.width}×${asset.height} · ` : ""}
                    {formatNumber(downloadCount(asset))} downloads
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => handleDownload(asset)} className="btn btn-primary btn-xs gap-1 rounded-lg font-bold">
                      <Download className="h-3.5 w-3.5" aria-hidden="true" /> Download
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(asset)}
                      className="btn btn-ghost btn-xs btn-square rounded-lg"
                      aria-label={`Copy link to ${asset.title}`}
                      title="Copy asset link"
                    >
                      {copiedId === asset.id ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Link2 className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="media-dialog-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedId(null);
          }}
        >
          <div className="surface-strong animate-rise relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-base-100">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setSelectedId(null)}
              className="btn btn-circle btn-sm absolute right-3 top-3 z-10 border border-base-content/15 bg-base-100/90"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className={cn("flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 sm:p-6", selected.type === "icon" ? "bg-base-200/60" : "bg-base-300/50")}>
              <img
                src={selected.url}
                alt={selected.title}
                className={cn(
                  "max-h-[58vh] w-auto max-w-full rounded-xl shadow-2xl",
                  selected.type === "icon" ? "max-h-[46vh] object-contain" : "object-contain",
                )}
              />
            </div>

            <div className="border-t border-base-content/10 bg-base-100 p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip border-primary/30 bg-primary/10 text-primary">{typeLabel(selected.type)}</span>
                    {selected.featured && <span className="chip border-[var(--brand-gold)]/40 text-[var(--brand-gold)]">★ Featured</span>}
                    {selected.width && selected.height && (
                      <span className="chip">{selected.width} × {selected.height}</span>
                    )}
                    <span className="chip">{formatNumber(downloadCount(selected))} downloads</span>
                    <span className="text-[11px] text-base-content/65">Added {formatDate(selected.created_at)}</span>
                  </div>
                  <h2 id="media-dialog-title" className="mt-3 font-display text-2xl font-extrabold leading-tight">{selected.title}</h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-base-content/65">{selected.description}</p>
                  {selected.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selected.tags.map((tag) => (
                        <span key={tag} className="chip !px-2 !py-0.5 !text-[10px]">#{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button type="button" onClick={() => handleDownload(selected)} className="btn btn-primary rounded-xl gap-2 font-bold">
                    <Download className="h-4 w-4" aria-hidden="true" /> Download
                  </button>
                  <button type="button" onClick={() => handleCopyLink(selected)} className="btn btn-outline rounded-xl gap-2 font-bold">
                    {copiedId === selected.id ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    {copiedId === selected.id ? "Link copied" : "Copy link"}
                  </button>
                  <a href={selected.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-square rounded-xl" aria-label="Open original in new tab">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
              {showAdminTips && (
                <p className="mt-3 text-xs text-base-content/65">
                  Admin tip: manage this asset from the{" "}
                  <a href="/admin/media" className="font-bold text-primary hover:underline">
                    media manager
                  </a>
                  .
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
