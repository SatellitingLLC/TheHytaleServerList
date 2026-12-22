"use client";

import { useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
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
    <label className="form-control block min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <select
        name={disabled ? undefined : name}
        defaultValue={value}
        disabled={disabled}
        className="select select-bordered w-full min-w-0 rounded-xl text-sm font-semibold disabled:cursor-default disabled:opacity-100"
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
        "flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors",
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
        className="checkbox checkbox-primary checkbox-xs shrink-0 rounded disabled:opacity-80"
      />
      {locked && <input type="hidden" name="tags" value={tag.slug} />}
      <TagIcon name={tag.icon} className="h-3.5 w-3.5 shrink-0 opacity-65" />
      <span className="min-w-0">{tag.name}</span>
    </label>
  );
}

export function ServerFilters({
  params,
  countries,
  action = "/find",
  resetHref,
  locked,
  variant = "sidebar",
}: {
  params: DirectoryParams;
  countries: readonly { name: string; count: number }[];
  action?: string;
  /** Route the Reset link returns to (defaults to the form action). */
  resetHref?: string;
  locked?: LockedFilters;
  /** "sidebar" is the compact vertical form; "panel" spans the content width above directory lists. */
  variant?: "sidebar" | "panel";
}) {
  const lockedTag = locked?.tag;
  const lockedCountry = locked?.country;
  const lockedVersion = locked?.version;
  const isPanel = variant === "panel";
  const bodyId = useId();
  // The wide panel collapses on phones to keep the server list close to the top;
  // it is always expanded from the `@min-[640px]` container breakpoint up.
  const [open, setOpen] = useState(() =>
    Boolean(params.q || params.tags.length || params.country || params.version || params.status),
  );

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
    <form
      key={formKey}
      action={action}
      method="get"
      className={cn("@container surface rounded-3xl", isPanel ? "p-4 sm:p-6" : "p-5")}
    >
      <div
        className={cn(
          "mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2",
          isPanel && "@min-[640px]:mb-5",
        )}
      >
        <div>
          <p className="eyebrow mb-1">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" /> Refine
          </p>
          <h2 className="font-display text-xl font-extrabold">Search &amp; filter</h2>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            href={resetHref ?? action}
            className="btn btn-ghost btn-xs gap-1.5 rounded-lg font-bold text-base-content/60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </Link>
          {isPanel && (
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls={bodyId}
              className="btn btn-outline btn-xs gap-1 rounded-lg font-bold @min-[640px]:hidden"
            >
              {open ? "Hide" : "Filters"}
              <ChevronDown
                className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      <div
        id={bodyId}
        className={cn(
          isPanel ? "space-y-4 @min-[640px]:space-y-5" : "space-y-5",
          isPanel && !open && "hidden @min-[640px]:block",
        )}
      >
        <div
          className={cn(
            "grid gap-4",
            isPanel
              ? "@min-[640px]:grid-cols-2 @min-[1120px]:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]"
              : "sm:grid-cols-2 lg:grid-cols-1",
          )}
        >
          <label
            className={cn(
              "form-control block min-w-0",
              isPanel && "@min-[640px]:col-span-2 @min-[1120px]:col-span-1",
            )}
          >
            <FieldLabel>Search</FieldLabel>
            <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
              <Search className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
              <input
                type="search"
                name="q"
                defaultValue={params.q}
                placeholder="Server name, keyword…"
                className="grow min-w-0 bg-transparent text-sm outline-none"
              />
            </span>
          </label>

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
          <div
            className={cn(
              isPanel
                ? "grid gap-4 @min-[900px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] @min-[900px]:gap-5"
                : "space-y-4",
            )}
          >
            <div>
              <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                Gamemodes
              </p>
              <div
                className={cn(
                  isPanel
                    ? "flex flex-wrap gap-1.5 @min-[640px]:grid @min-[640px]:grid-cols-3 @min-[1120px]:grid-cols-4"
                    : "thin-scroll grid max-h-[19.5rem] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1",
                )}
              >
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
              <div
                className={cn(
                  isPanel
                    ? "flex flex-wrap gap-1.5 @min-[640px]:grid @min-[640px]:grid-cols-3 @min-[900px]:grid-cols-2"
                    : "grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1",
                )}
              >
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

        <div
          className={cn(
            isPanel && "@min-[640px]:flex @min-[640px]:items-center @min-[640px]:justify-between @min-[640px]:gap-6",
          )}
        >
          <button
            type="submit"
            className={cn(
              "btn btn-primary rounded-xl font-bold",
              isPanel
                ? "w-full @min-[640px]:order-2 @min-[640px]:w-auto @min-[640px]:shrink-0 @min-[640px]:px-6"
                : "btn-block",
            )}
          >
            <Search className="h-4 w-4" aria-hidden="true" /> Apply filters
          </button>
          <p
            className={cn(
              "text-[11px] text-base-content/45",
              isPanel
                ? "mt-3 text-center @min-[640px]:order-1 @min-[640px]:mt-0 @min-[640px]:text-left"
                : "text-center",
            )}
          >
            Selecting multiple gamemodes or tags shows servers matching <b>any</b> of them.
          </p>
        </div>
      </div>
    </form>
  );
}
