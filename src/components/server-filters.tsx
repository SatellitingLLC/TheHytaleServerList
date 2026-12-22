"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { TagIcon } from "@/components/tag-icon";
import { ALL_TAGS, EXTRA_TAGS, GAMEMODES, SORT_OPTIONS, VERSIONS, tagLabel } from "@/lib/constants";
import type { DirectoryParams, LockedFilters } from "@/lib/search-params";
import { cn } from "@/lib/utils";

const ALL_TAG_SLUGS = new Set(ALL_TAGS.map((tag) => tag.slug));

function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-base-content/55">{children}</span>
  );
}

function FilterSelect({
  name,
  label,
  value,
  disabled = false,
  children,
}: {
  name: string;
  label: string;
  value: string;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="form-control block">
      <FieldLabel>{label}</FieldLabel>
      <select
        name={disabled ? undefined : name}
        defaultValue={value}
        disabled={disabled}
        className="select select-bordered w-full rounded-xl text-sm font-semibold disabled:cursor-default disabled:opacity-100"
      >
        {children}
      </select>
      {disabled && <input type="hidden" name={name} value={value} />}
    </label>
  );
}

function TagCheckbox({
  tag,
  checked,
  locked = false,
}: {
  tag: { slug: string; name: string; icon: string };
  checked: boolean;
  locked?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors",
        locked
          ? "cursor-default border-primary/45 bg-primary/10"
          : "cursor-pointer border-base-content/10 hover:border-primary/40 hover:bg-base-content/5 has-[:checked]:border-primary/50 has-[:checked]:bg-primary/10",
      )}
    >
      <input
        type="checkbox"
        name="tags"
        value={tag.slug}
        defaultChecked={checked || locked}
        disabled={locked}
        className="checkbox checkbox-primary checkbox-xs rounded disabled:opacity-80"
      />
      {locked && <input type="hidden" name="tags" value={tag.slug} />}
      <TagIcon name={tag.icon} className="h-3.5 w-3.5 opacity-65" />
      <span>{tag.name}</span>
    </label>
  );
}

export function ServerFilters({
  params,
  countries,
  action = "/find",
  resetHref,
  locked,
}: {
  params: DirectoryParams;
  countries: readonly { name: string; count: number }[];
  action?: string;
  /** Route the Reset link returns to (defaults to the form action). */
  resetHref?: string;
  locked?: LockedFilters;
}) {
  const lockedTag = locked?.tag;
  const lockedCountry = locked?.country;
  const lockedVersion = locked?.version;

  const formKey = JSON.stringify([
    action,
    params.q,
    params.tags,
    params.country,
    params.version,
    params.status,
    params.sort,
    locked,
  ]);
  const unrenderedTags = params.tags.filter((tag) => tag !== lockedTag && !ALL_TAG_SLUGS.has(tag));
  const unknownLockedTag =
    lockedTag && !ALL_TAG_SLUGS.has(lockedTag)
      ? { slug: lockedTag, name: tagLabel(lockedTag), icon: "Sparkles" }
      : null;
  const countryOptions =
    lockedCountry && !countries.some((country) => country.name === lockedCountry)
      ? [{ name: lockedCountry, count: 0 }, ...countries]
      : countries;
  const versionOptions =
    lockedVersion && !VERSIONS.includes(lockedVersion) ? [lockedVersion, ...VERSIONS] : VERSIONS;

  return (
    <form key={formKey} action={action} method="get" className="surface rounded-3xl p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Refine
          </p>
          <h2 className="font-display text-xl font-extrabold">Search &amp; filter</h2>
        </div>
        <Link href={resetHref ?? action} className="btn btn-ghost btn-xs gap-1.5 rounded-lg font-bold text-base-content/60">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </Link>
      </div>

      <div className="space-y-5">
        <label className="form-control block">
          <FieldLabel>Search</FieldLabel>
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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <FilterSelect
            name="country"
            label="Location"
            value={lockedCountry ?? params.country}
            disabled={Boolean(lockedCountry)}
          >
            <option value="">Any country</option>
            {countryOptions.map((country) => (
              <option key={country.name} value={country.name}>
                {country.name} ({country.count})
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            name="version"
            label="Version"
            value={lockedVersion ?? params.version}
            disabled={Boolean(lockedVersion)}
          >
            <option value="">Any version</option>
            {versionOptions.map((version) => (
              <option key={version} value={version}>
                Hytale {version}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect name="status" label="Status" value={params.status}>
            <option value="">Any status</option>
            <option value="online">Online now</option>
            <option value="offline">Offline</option>
          </FilterSelect>

          <FilterSelect name="sort" label="Sort by" value={params.sort}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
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
              <div className="thin-scroll grid max-h-[19.5rem] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1">
                {GAMEMODES.map((mode) => (
                  <TagCheckbox
                    key={mode.slug}
                    tag={mode}
                    checked={params.tags.includes(mode.slug)}
                    locked={lockedTag === mode.slug}
                  />
                ))}
                {unknownLockedTag && <TagCheckbox tag={unknownLockedTag} checked locked />}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                Features &amp; playstyle
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                {EXTRA_TAGS.map((tag) => (
                  <TagCheckbox
                    key={tag.slug}
                    tag={tag}
                    checked={params.tags.includes(tag.slug)}
                    locked={lockedTag === tag.slug}
                  />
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
