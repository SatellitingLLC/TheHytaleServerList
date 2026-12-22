import { SORT_OPTIONS, type ServerSort } from "@/lib/constants";

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function firstParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function allParams(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  return value.split(",").map((part) => part.trim()).filter(Boolean);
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

export function directoryPageHref(
  basePath: string,
  params: DirectoryParams,
  page: number,
  opts: { includeSort?: boolean; includePageQuery?: boolean } = {},
) {
  const { includeSort = true, includePageQuery = true } = opts;
  const qs = buildQuery({
    q: params.q || undefined,
    tags: params.tags.length ? params.tags : undefined,
    country: params.country || undefined,
    version: params.version || undefined,
    status: params.status || undefined,
    sort: includeSort && params.sort !== "votes" ? params.sort : undefined,
    page: includePageQuery && page > 1 ? page : undefined,
  });
  return `${basePath}${qs}`;
}

export function hasActiveFilters(params: DirectoryParams) {
  return Boolean(params.q || params.tags.length || params.country || params.version || params.status);
}
