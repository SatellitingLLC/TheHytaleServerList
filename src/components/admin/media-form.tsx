"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ImagePlus, Save, Sparkles } from "lucide-react";
import { saveMediaAssetAction } from "@/app/actions/media";
import { ImageUrlField } from "@/components/admin/image-url-field";
import { SubmitButton } from "@/components/submit-button";
import { MEDIA_TYPES } from "@/lib/constants";
import type { ActionState, MediaAssetRow, MediaType } from "@/lib/types";

const initialState: ActionState = {};

export function MediaForm({ asset }: { asset?: MediaAssetRow | null }) {
  const [state, formAction] = useActionState(saveMediaAssetAction, initialState);
  const [type, setType] = useState<MediaType>(asset?.type ?? "banner");
  const editing = Boolean(asset);

  const hintByType: Record<MediaType, string> = {
    banner: "Recommended 1600×500. Upload a banner image or paste a site path / https URL.",
    icon: "Recommended 512×512 transparent or rounded square image.",
    wallpaper: "Recommended 1920×1080. Desktop and mobile backgrounds.",
    promo: "Recommended 1200×630. Social share cards for Open Graph, X and Discord.",
  };

  return (
    <form action={formAction} className="surface rounded-3xl p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="icon-tile h-10 w-10 rounded-xl">
          <ImagePlus className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="eyebrow mb-0.5">{editing ? "Editing asset" : "New asset"}</p>
          <h2 className="font-display text-xl font-extrabold leading-tight">{editing ? asset?.title : "Add to media kit"}</h2>
        </div>
      </div>

      {asset && <input type="hidden" name="id" value={asset.id} />}

      {state.error && (
        <div className="alert alert-error mb-4 rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}

      <div className="space-y-4">
        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">Title <span className="text-error">*</span></span>
          <input
            type="text"
            name="title"
            required
            minLength={2}
            maxLength={120}
            defaultValue={asset?.title ?? ""}
            placeholder="e.g. Orbis Awaits — Desktop Wallpaper"
            className="input input-bordered w-full rounded-xl text-sm font-semibold"
          />
        </label>

        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">Description</span>
          <textarea
            name="description"
            rows={3}
            maxLength={600}
            defaultValue={asset?.description ?? ""}
            placeholder="Where would someone use this asset? Mention dimensions or best use cases."
            className="textarea textarea-bordered w-full rounded-2xl text-sm leading-relaxed"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Asset type <span className="text-error">*</span></span>
            <select
              name="type"
              value={type}
              onChange={(event) => setType(event.target.value as MediaType)}
              className="select select-bordered w-full rounded-xl text-sm font-semibold"
            >
              {MEDIA_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.singular}
                </option>
              ))}
            </select>
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Tags <span className="font-normal text-base-content/45">(comma separated)</span></span>
            <input
              type="text"
              name="tags"
              defaultValue={asset?.tags.join(", ") ?? ""}
              placeholder="wallpaper, desktop, night"
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
        </div>

        <ImageUrlField
          name="url"
          label="Asset file or URL"
          defaultValue={asset?.url}
          aspect="cover"
          folder="media-kit"
          placeholder="/media/my-asset.png or https://…"
          hint={hintByType[type]}
        />

        <label className="form-control block">
          <span className="mb-2 block text-sm font-bold">Thumbnail URL <span className="font-normal text-base-content/45">(optional)</span></span>
          <input
            type="text"
            name="thumbnail_url"
            defaultValue={asset?.thumbnail_url ?? ""}
            placeholder="Leave blank to use the asset itself as the thumbnail"
            className="input input-bordered w-full rounded-xl text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Width (px)</span>
            <input
              type="number"
              name="width"
              min={1}
              max={20000}
              defaultValue={asset?.width ?? ""}
              placeholder="1920"
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
          <label className="form-control block">
            <span className="mb-2 block text-sm font-bold">Height (px)</span>
            <input
              type="number"
              name="height"
              min={1}
              max={20000}
              defaultValue={asset?.height ?? ""}
              placeholder="1080"
              className="input input-bordered w-full rounded-xl text-sm"
            />
          </label>
        </div>

        <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-base-content/10 p-3.5 has-[:checked]:border-primary/45 has-[:checked]:bg-primary/8">
          <span>
            <span className="flex items-center gap-1.5 text-sm font-extrabold">
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" /> Featured asset
            </span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-base-content/50">Featured assets sort first in the media gallery.</span>
          </span>
          <input type="checkbox" name="featured" defaultChecked={asset?.featured ?? false} className="toggle toggle-primary toggle-sm shrink-0" />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        {editing ? (
          <Link href="/admin/media" className="btn btn-ghost btn-sm rounded-xl font-bold">
            Cancel edit
          </Link>
        ) : (
          <span className="text-[11px] text-base-content/45">New assets appear in the public gallery instantly.</span>
        )}
        <SubmitButton className="btn-primary rounded-xl px-6 font-bold" pendingText="Saving asset…">
          <Save className="h-4 w-4" aria-hidden="true" /> {editing ? "Save asset" : "Add asset"}
        </SubmitButton>
      </div>
    </form>
  );
}
