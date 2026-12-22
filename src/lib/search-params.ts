import { SORT_OPTIONS, tagLabel, type ServerSort } from "@/lib/constants";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function allParams(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  return value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

export type DirectoryParams = {
  q: string;
  tags: string[];
  country: string;
  version: string;
  status: string;
  sort: ServerSort;
  page: number;
};

/** Filters that are fixed by a taxonomy route (e.g. /gamemode/pvp) and cannot be removed in the sidebar. */
export type LockedFilters = {
  tag?: string;
  country?: string;
  version?: string;
};

export type FilterRemoval = {
  kind: "q" | "tag" | "country" | "version" | "status" | "sort";
  value?: string;
};

export type ActiveFilterChip = {
  key: string;
  label: string;
  href: string;
};

const VALID_SORTS = new Set(SORT_OPTIONS.map((option) => option.value));

export function parseDirectoryParams(sp: RawSearchParams, defaultSort: ServerSort = "votes"): DirectoryParams {
  const sortRaw = firstParam(sp.sort) as ServerSort;
  const pageRaw = Number.parseInt(firstParam(sp.page), 10);
  const tags = [...new Set([...allParams(sp.tags), ...allParams(sp.tag)])].map((tag) => tag.toLowerCase());

  return {
    q: firstParam(sp.q).trim().slice(0, 80),
    tags,
    country: firstParam(sp.country).trim(),
    version: firstParam(sp.version).trim(),
    status: ["online", "offline"].includes(firstParam(sp.status)) ? firstParam(sp.status) : "",
    sort: VALID_SORTS.has(sortRaw) ? sortRaw : defaultSort,
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? Math.floor(pageRaw) : 1,
  };
}

export function buildQuery(params: Record<string, string | number | string[] | undefined | null>) {
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item) usp.append(key, item);
      }
    } else {
      usp.set(key, String(value));
    }
  }
  const qs = usp.toString();
  return qs ? `?${qs}` : "";
}

/** Canonical href for a directory view, preserving active filters and optionally targeting a page. */
export function pageHref(
  basePath: string,
  params: DirectoryParams,
  page = 1,
  opts: { defaultSort?: ServerSort } = {},
) {
  const { defaultSort = "votes" } = opts;
  const qs = buildQuery({
    q: params.q || undefined,
    tags: params.tags.length ? params.tags : undefined,
    country: params.country || undefined,
    version: params.version || undefined,
    status: params.status || undefined,
    sort: params.sort !== defaultSort ? params.sort : undefined,
    page: page > 1 ? page : undefined,
  });
  return `${basePath}${qs}`;
}

/** Href that removes a single active filter (or resets sort) while keeping every other filter. */
export function removeFilterHref(
  basePath: string,
  params: DirectoryParams,
  remove: FilterRemoval,
  opts: { defaultSort?: ServerSort } = {},
) {
  const { defaultSort = "votes" } = opts;
  const next: DirectoryParams = {
    ...params,
    page: 1,
    q: remove.kind === "q" ? "" : params.q,
    tags: remove.kind === "tag" ? params.tags.filter((tag) => tag !== remove.value) : params.tags,
    country: remove.kind === "country" ? "" : params.country,
    version: remove.kind === "version" ? "" : params.version,
    status: remove.kind === "status" ? "" : params.status,
    sort: remove.kind === "sort" ? defaultSort : params.sort,
  };
  return pageHref(basePath, next, 1, { defaultSort });
}

/** True when the query has at least one removable filter (locked taxonomy filters and the default sort do not count). */
export function hasActiveFilters(
  params: DirectoryParams,
  opts: { locked?: LockedFilters; defaultSort?: ServerSort } = {},
) {
  const { locked = {}, defaultSort = "votes" } = opts;
  return Boolean(
    params.q ||
      params.tags.some((tag) => tag !== locked.tag) ||
      (params.country && params.country !== locked.country) ||
      (params.version && params.version !== locked.version) ||
      params.status ||
      params.sort !== defaultSort,
  );
}

/** Removable filter chips for the active directory query. Locked taxonomy filters are never shown as removable. */
export function activeFilterChips(
  basePath: string,
  params: DirectoryParams,
  opts: { locked?: LockedFilters; defaultSort?: ServerSort } = {},
): { chips: ActiveFilterChip[]; clearHref: string; count: number } {
  const { locked = {}, defaultSort = "votes" } = opts;
  const hrefOpts = { defaultSort };
  const chips: ActiveFilterChip[] = [];

  if (params.q) {
    chips.push({
      key: "q",
      label: `\u201c${params.q}\u201d`,
      href: removeFilterHref(basePath, params, { kind: "q" }, hrefOpts),
    });
  }
  for (const tag of params.tags) {
    if (tag === locked.tag) continue;
    chips.push({
      key: `tag:${tag}`,
      label: tagLabel(tag),
      href: removeFilterHref(basePath, params, { kind: "tag", value: tag }, hrefOpts),
    });
  }
  if (params.country && params.country !== locked.country) {
    chips.push({
      key: "country",
      label: params.country,
      href: removeFilterHref(basePath, params, { kind: "country" }, hrefOpts),
    });
  }
  if (params.version && params.version !== locked.version) {
    chips.push({
      key: "version",
      label: `Hytale ${params.version}`,
      href: removeFilterHref(basePath, params, { kind: "version" }, hrefOpts),
    });
  }
  if (params.status) {
    chips.push({
      key: "status",
      label: params.status === "online" ? "Online only" : "Offline only",
      href: removeFilterHref(basePath, params, { kind: "status" }, hrefOpts),
    });
  }
  if (params.sort !== defaultSort) {
    const sortLabel = SORT_OPTIONS.find((option) => option.value === params.sort)?.label ?? params.sort;
    chips.push({
      key: "sort",
      label: `Sort: ${sortLabel}`,
      href: removeFilterHref(basePath, params, { kind: "sort" }, hrefOpts),
    });
  }

  return { chips, clearHref: basePath, count: chips.length };
}
