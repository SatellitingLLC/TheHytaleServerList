"use client";

import Link from "next/link";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { ALL_TAGS, EXTRA_TAGS, GAMEMODES, SORT_OPTIONS, VERSIONS } from "@/lib/constants";
import { TagIcon } from "@/components/tag-icon";
import type { DirectoryParams } from "@/lib/search-params";

const RENDERED_TAG_SLUGS = new Set(ALL_TAGS.map((tag) => tag.slug));

function TagCheckbox({
  tag,
  checked,
}: {
  tag: { slug: string; name: string; icon: string };
  checked: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-base-content/10 px-2.5 py-2 text-xs font-bold transition-colors hover:border-primary/40 hover:bg-base-content/5 has-[:checked]:border-primary/50 has-[:checked]:bg-primary/10">
      <input
        type="checkbox"
        name="tags"
        value={tag.slug}
        defaultChecked={checked}
        className="checkbox checkbox-primary checkbox-xs rounded"
      />
      <TagIcon name={tag.icon} className="h-3.5 w-3.5 opacity-65" />
      <span>{tag.name}</span>
    </label>
  );
}

export function ServerFilters({
  params,
  countries,
  action = "/find",
  showSort = true,
}: {
  params: DirectoryParams;
  countries: { name: string; count: number }[];
  action?: string;
  showSort?: boolean;
}) {
  const unrenderedTags = params.tags.filter((tag) => !RENDERED_TAG_SLUGS.has(tag));

  return (
    <form action={action} method="get" className="surface rounded-3xl p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Refine
          </p>
          <h2 className="font-display text-xl font-extrabold">Search &amp; filter</h2>
        </div>
        <Link href={action} className="btn btn-ghost btn-xs gap-1.5 rounded-lg font-bold text-base-content/60">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </Link>
      </div>

      <div className="space-y-5">
        <label className="form-control block">
          <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-base-content/55">Search</span>
          <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
            <Search className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={params.q}
              placeholder="Server name, keyword…"
              className="grow bg-transparent text-sm outline-none"
            />
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <label className="form-control block">
            <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-base-content/55">Location</span>
            <select name="country" defaultValue={params.country} className="select select-bordered w-full rounded-xl text-sm font-semibold">
              <option value="">Any country</option>
              {countries.map((country) => (
                <option key={country.name} value={country.name}>
                  {country.name} ({country.count})
                </option>
              ))}
            </select>
          </label>

          <label className="form-control block">
            <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-base-content/55">Version</span>
            <select name="version" defaultValue={params.version} className="select select-bordered w-full rounded-xl text-sm font-semibold">
              <option value="">Any version</option>
              {VERSIONS.map((version) => (
                <option key={version} value={version}>
                  Hytale {version}
                </option>
              ))}
            </select>
          </label>

          <label className="form-control block">
            <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-base-content/55">Status</span>
            <select name="status" defaultValue={params.status} className="select select-bordered w-full rounded-xl text-sm font-semibold">
              <option value="">Any status</option>
              <option value="online">Online now</option>
              <option value="offline">Offline</option>
            </select>
          </label>

          {showSort && (
            <label className="form-control block">
              <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-base-content/55">Sort by</span>
              <select name="sort" defaultValue={params.sort} className="select select-bordered w-full rounded-xl text-sm font-semibold">
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <fieldset>
          <legend className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-base-content/55">
            Gamemodes &amp; tags
          </legend>
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                Gamemodes
              </p>
              <div className="thin-scroll grid max-h-[19.5rem] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {GAMEMODES.map((mode) => (
                  <TagCheckbox key={mode.slug} tag={mode} checked={params.tags.includes(mode.slug)} />
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                Features &amp; playstyle
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                {EXTRA_TAGS.map((tag) => (
                  <TagCheckbox key={tag.slug} tag={tag} checked={params.tags.includes(tag.slug)} />
                ))}
              </div>
            </div>

            {unrenderedTags.length > 0 && (
              <div className="hidden">
                {unrenderedTags.map((tag) => (
                  <input key={tag} type="hidden" name="tags" value={tag} />
                ))}
              </div>
            )}
          </div>
        </fieldset>

        <button type="submit" className="btn btn-primary btn-block rounded-xl font-bold">
          <Search className="h-4 w-4" aria-hidden="true" /> Apply filters
        </button>
        <p className="text-center text-[11px] text-base-content/45">
          Selecting multiple gamemodes or tags shows servers matching <b>any</b> of them.
        </p>
      </div>
    </form>
  );
}
