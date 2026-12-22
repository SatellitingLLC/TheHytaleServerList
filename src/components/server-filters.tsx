"use client";

import { useId, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Loader2, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { TagIcon } from "@/components/tag-icon";
import {
  ALL_TAGS,
  EXTRA_TAGS,
  GAMEMODES,
  SORT_OPTIONS,
  VERSIONS,
  tagLabel,
  type ServerSort,
} from "@/lib/constants";
import { pageHref, type DirectoryParams, type LockedFilters } from "@/lib/search-params";
import { cn } from "@/lib/utils";

const ALL_TAG_SLUGS = new Set(ALL_TAGS.map((tag) => tag.slug));
const VALID_SORTS = new Set(SORT_OPTIONS.map((option) => option.value));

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
  selectClassName,
  children,
}: {
  name: string;
  label: string;
  value: string;
  disabled?: boolean;
  selectClassName?: string;
  children: ReactNode;
}) {
  return (
    <label className="form-control block min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <select
        name={disabled ? undefined : name}
        defaultValue={value}
        disabled={disabled}
        className={cn(
          "select select-bordered w-full min-w-0 rounded-xl font-semibold disabled:cursor-default disabled:opacity-100",
          selectClassName,
        )}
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

type ServerFiltersProps = {
  params: DirectoryParams;
  countries: readonly { name: string; count: number }[];
  /** Route the filter form submits to; defaults to the current pathname. */
  action?: string;
  /** Route the Reset link returns to (defaults to the form action). */
  resetHref?: string;
  locked?: LockedFilters;
  /** Sort used when `sort` is absent from the URL; omitted from submitted URLs when selected. */
  defaultSort?: ServerSort;
  /** "sidebar" is the compact vertical form; "panel" spans the content width above directory lists. */
  variant?: "sidebar" | "panel";
};

/**
 * Remounts the form whenever the URL-backed filter state changes so browser
 * back/forward and chip removals always keep the inputs in sync.
 */
export function ServerFilters(props: ServerFiltersProps) {
  const { params, action, locked, defaultSort = "votes" } = props;
  const formKey = JSON.stringify([
    action,
    defaultSort,
    params.q,
    params.tags,
    params.country,
    params.version,
    params.status,
    params.sort,
    locked,
  ]);
  return <ServerFilterForm key={formKey} {...props} />;
}

function ServerFilterForm({
  params,
  countries,
  action,
  resetHref,
  locked,
  defaultSort = "votes",
  variant = "sidebar",
}: ServerFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const advancedId = useId();

  const lockedTag = locked?.tag;
  const lockedCountry = locked?.country;
  const lockedVersion = locked?.version;
  const isPanel = variant === "panel";
  const targetPath = action ?? pathname;
  const resetTarget = resetHref ?? targetPath;
  const selectedTags = params.tags.filter((tag) => tag !== lockedTag);
  const [advancedOpen, setAdvancedOpen] = useState(() => selectedTags.length > 0);
  const selectClassName = isPanel
    ? "pl-2 pr-5 text-xs tracking-tight @min-[1000px]:pl-3 @min-[1000px]:pr-7 @min-[1000px]:text-sm @min-[1000px]:tracking-normal"
    : "pl-2 pr-5 text-xs tracking-tight lg:pl-3 lg:pr-7 lg:text-sm lg:tracking-normal";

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;

    const data = new FormData(event.currentTarget);
    const statusRaw = String(data.get("status") ?? "");
    const sortRaw = String(data.get("sort") ?? defaultSort);
    const nextParams: DirectoryParams = {
      q: String(data.get("q") ?? "").trim().slice(0, 80),
      tags: Array.from(
        new Set(
          data
            .getAll("tags")
            .map(String)
            .filter((tag) => tag && tag !== lockedTag),
        ),
      ),
      // Taxonomy routes fix these filters, so keep them out of the query string.
      country: lockedCountry ? "" : String(data.get("country") ?? "").trim(),
      version: lockedVersion ? "" : String(data.get("version") ?? "").trim(),
      status: statusRaw === "online" || statusRaw === "offline" ? statusRaw : "",
      sort: VALID_SORTS.has(sortRaw as ServerSort) ? (sortRaw as ServerSort) : defaultSort,
      page: 1,
    };
    const href = pageHref(targetPath, nextParams, 1, { defaultSort });

    startTransition(() => {
      router.push(href, { scroll: false });
    });
  }

  return (
    <form
      ref={formRef}
      action={targetPath}
      method="get"
      onSubmit={handleSubmit}
      aria-busy={isPending}
      className={cn("@container surface rounded-3xl", isPanel ? "p-4 sm:p-6" : "p-5 lg:p-4")}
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
            href={resetTarget}
            onClick={() => formRef.current?.reset()}
            className="btn btn-ghost btn-xs gap-1.5 rounded-lg font-bold text-base-content/60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
          </Link>
        </div>
      </div>

      <div className={cn(isPanel ? "space-y-3 @min-[640px]:space-y-4" : "space-y-3")}>
        <div className="flex items-stretch gap-2">
          <label className="input input-bordered flex min-w-0 flex-1 items-center gap-2 rounded-xl">
            <Search className={cn("h-4 w-4 shrink-0 opacity-45", !isPanel && "lg:hidden")} aria-hidden="true" />
            <span className="sr-only">Search servers</span>
            <input
              type="search"
              name="q"
              defaultValue={params.q}
              maxLength={80}
              placeholder={isPanel ? "Search by server name or keyword…" : "Search servers…"}
              className="grow min-w-0 bg-transparent text-sm outline-none"
            />
          </label>
          <button
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            className="btn btn-primary h-10 min-h-10 shrink-0 gap-1.5 rounded-xl px-2.5 font-bold @min-[640px]:px-5"
          >
            {isPending ? (
              <Loader2 className="hidden h-4 w-4 animate-spin @min-[640px]:block" aria-hidden="true" />
            ) : (
              <Search className="hidden h-4 w-4 @min-[640px]:block" aria-hidden="true" />
            )}
            <span className="grid" aria-live="polite">
              <span className={cn("col-start-1 row-start-1", isPending && "invisible")}>Apply filters</span>
              <span className={cn("col-start-1 row-start-1", !isPending && "invisible")} aria-hidden={!isPending}>
                Applying…
              </span>
            </span>
          </button>
        </div>

        <div
          className={cn(
            "grid gap-3",
            isPanel ? "grid-cols-2 @min-[760px]:grid-cols-4 @min-[760px]:gap-4" : "grid-cols-2 lg:grid-cols-1",
          )}
        >
          <FilterSelect
            name="country"
            label="Location"
            value={lockedCountry ?? params.country}
            disabled={Boolean(lockedCountry)}
            selectClassName={selectClassName}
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
            selectClassName={selectClassName}
          >
            <option value="">Any version</option>
            {versionOptions.map((version) => (
              <option key={version} value={version}>
                Hytale {version}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect name="status" label="Status" value={params.status} selectClassName={selectClassName}>
            <option value="">Any status</option>
            <option value="online">Online now</option>
            <option value="offline">Offline</option>
          </FilterSelect>

          <FilterSelect name="sort" label="Sort by" value={params.sort} selectClassName={selectClassName}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </FilterSelect>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setAdvancedOpen((value) => !value)}
            aria-expanded={advancedOpen}
            aria-controls={advancedId}
            className="btn btn-ghost btn-sm -ml-1.5 gap-1.5 rounded-xl px-2.5 font-bold text-base-content/70 hover:text-base-content"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Advanced search
            {selectedTags.length > 0 && (
              <span className="badge badge-primary badge-sm font-bold">{selectedTags.length}</span>
            )}
            <ChevronDown
              className={cn("h-4 w-4 transition-transform", advancedOpen && "rotate-180")}
              aria-hidden="true"
            />
          </button>
          {isPanel && (
            <span className="hidden text-[11px] font-semibold text-base-content/45 @min-[640px]:inline">
              Gamemodes &amp; tags
            </span>
          )}
        </div>

        <div
          id={advancedId}
          hidden={!advancedOpen}
          className="border-t border-base-content/8 pt-4 @min-[640px]:pt-5"
        >
          <fieldset>
            <legend className="sr-only">Gamemodes and tags</legend>
            <div
              className={cn(
                "grid gap-4",
                isPanel && "@min-[900px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] @min-[900px]:gap-5",
              )}
            >
              <div>
                <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                  Gamemodes
                </p>
                <div
                  className={cn(
                    "grid gap-1.5",
                    isPanel
                      ? "grid-cols-2 @min-[640px]:grid-cols-3 @min-[1120px]:grid-cols-4"
                      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-1",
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
                    "grid gap-1.5",
                    isPanel
                      ? "grid-cols-2 @min-[640px]:grid-cols-3 @min-[900px]:grid-cols-2"
                      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-1",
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
          <p className="mt-3 text-[11px] text-base-content/45">
            Selecting multiple gamemodes or tags shows servers matching <b>any</b> of them.
          </p>
        </div>
      </div>
    </form>
  );
}
