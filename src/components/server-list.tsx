import type { ReactNode } from "react";
import Link from "next/link";
import { SearchX, X } from "lucide-react";
import { Pagination } from "@/components/pagination";
import { ServerRankCard } from "@/components/server-cards";
import { EmptyState } from "@/components/ui";
import { SORT_OPTIONS, type ServerSort } from "@/lib/constants";
import {
  activeFilterChips,
  hasActiveFilters,
  pageHref,
  type DirectoryParams,
  type LockedFilters,
} from "@/lib/search-params";
import type { ServerListResult } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

export type ServerListEmpty = {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

export type ServerListProps = {
  /** Servers, total count and pagination metadata for the current directory query. */
  result: ServerListResult;
  /** Route that filter chips, pagination and the clear action link back to. */
  basePath: string;
  /** Active query state used for the summary, chips and pagination links. */
  params: DirectoryParams;
  /** Taxonomy filters fixed by the route; removed from chip/pagination URLs. */
  locked?: LockedFilters;
  /** Sort used when `sort` is absent from the URL. */
  defaultSort?: ServerSort;
  /** Render the results summary and active-filter chips above the list. */
  showSummary?: boolean;
  /** Render pagination under the list when there is more than one page. */
  showPagination?: boolean;
  /** Rank printed on the first card. Derived from `page`/`perPage` when omitted. */
  startRank?: number;
  /** Empty-state content when there are no servers to show. */
  empty?: ServerListEmpty;
  className?: string;
};

const DEFAULT_EMPTY: ServerListEmpty = {
  title: "No servers match those filters",
  description:
    "Try removing a filter, searching for a different keyword, or explore every gamemode from the directory.",
};

function withoutLockedFilters(params: DirectoryParams, locked?: LockedFilters): DirectoryParams {
  if (!locked) return params;
  return {
    ...params,
    tags: locked.tag ? params.tags.filter((tag) => tag !== locked.tag) : params.tags,
    country: locked.country ? "" : params.country,
    version: locked.version ? "" : params.version,
  };
}

function ListSummary({
  result,
  basePath,
  params,
  locked,
  defaultSort,
}: {
  result: ServerListResult;
  basePath: string;
  params: DirectoryParams;
  locked?: LockedFilters;
  defaultSort: ServerSort;
}) {
  const { count, page, perPage } = result;
  const opts = { locked, defaultSort };
  const { chips, clearHref, count: activeCount } = activeFilterChips(basePath, params, opts);
  const hasActive = hasActiveFilters(params, opts);
  const from = count === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(count, page * perPage);
  const sortLabel = SORT_OPTIONS.find((option) => option.value === params.sort)?.label ?? params.sort;
  const meta = [
    ...(count > 0 ? [`Showing ${from}\u2013${to}`] : []),
    ...(activeCount > 0 ? [`${activeCount} active ${activeCount === 1 ? "filter" : "filters"}`] : []),
    `Sorted by ${sortLabel}`,
  ].join(" \u00b7 ");

  return (
    <div className="mb-5">
      <div className="surface-soft flex flex-col gap-3 rounded-2xl px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-lg font-extrabold leading-tight">
            {count === 0 ? "No servers found" : `${formatNumber(count)} ${count === 1 ? "server" : "servers"} found`}
          </p>
          <p className="mt-0.5 text-xs text-base-content/55">{meta}</p>
        </div>
        {hasActive && (
          <Link
            href={clearHref}
            className="btn btn-ghost btn-xs self-start rounded-lg font-bold text-primary sm:self-auto"
          >
            Clear all filters
          </Link>
        )}
      </div>

      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-base-content/50">Active filters:</span>
          {chips.map((chip) => (
            <Link
              key={chip.key}
              href={chip.href}
              aria-label={`Remove filter: ${chip.label}`}
              className="chip chip-active"
            >
              {chip.label} <X className="h-3 w-3" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Presentational server directory list: summary, active-filter chips, ranked
 * cards, pagination and empty state. Data fetching lives in server pages.
 */
export function ServerList({
  result,
  basePath,
  params,
  locked,
  defaultSort = "votes",
  showSummary = true,
  showPagination = true,
  startRank,
  empty = DEFAULT_EMPTY,
  className,
}: ServerListProps) {
  const { servers, page, perPage, totalPages } = result;
  const firstRank = startRank ?? (page - 1) * perPage + 1;
  const linkParams = withoutLockedFilters(params, locked);

  return (
    <div className={className}>
      {showSummary && (
        <ListSummary
          result={result}
          basePath={basePath}
          params={linkParams}
          locked={locked}
          defaultSort={defaultSort}
        />
      )}

      {servers.length > 0 ? (
        <>
          <div className="space-y-4">
            {servers.map((server, index) => (
              <ServerRankCard key={server.id} server={server} rank={firstRank + index} />
            ))}
          </div>
          {showPagination && (
            <Pagination
              className="mt-10"
              page={page}
              totalPages={totalPages}
              buildHref={(target) => pageHref(basePath, linkParams, target, { defaultSort })}
            />
          )}
        </>
      ) : (
        <EmptyState
          icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
          title={empty.title}
          description={empty.description}
          action={empty.action}
        />
      )}
    </div>
  );
}
