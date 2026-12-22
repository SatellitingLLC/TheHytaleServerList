import type { ReactNode } from "react";
import { ServerFilters } from "@/components/server-filters";
import { ServerList, type ServerListEmpty } from "@/components/server-list";
import type { ServerSort } from "@/lib/constants";
import type { DirectoryParams, LockedFilters } from "@/lib/search-params";
import type { ServerListResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ServerDirectoryProps = {
  /** Servers, total count and pagination metadata for the current directory query. */
  result: ServerListResult;
  /** Current route; filter chips, reset and pagination link back to it. */
  basePath: string;
  /** Active query state; prefills the filter form, chips and pagination links. */
  params: DirectoryParams;
  /** Countries shown in the filter panel (used when filters are rendered). */
  countries?: readonly { name: string; count: number }[];
  /**
   * Where the shared search/filter form renders:
   * - "above": a full-width panel above the list (default, used by directory pages)
   * - "sidebar": a non-sticky sidebar column (/find)
   * - "none": no filter form (homepage)
   */
  filtersPosition?: "above" | "sidebar" | "none";
  /** Fixed taxonomy filters the filter form displays as locked. */
  locked?: LockedFilters;
  /** Sort used when `sort` is not present in the URL. */
  defaultSort?: ServerSort;
  /** Render pagination under the list when there is more than one page. */
  showPagination?: boolean;
  /** Rank printed on the first card. Derived from `page`/`perPage` when omitted. */
  startRank?: number;
  /** Optional intro above the list inside the main column. */
  heading?: ReactNode;
  /** Optional widgets rendered in a non-sticky sidebar beside the list. */
  sidebar?: ReactNode;
  /** Optional content below the list/pagination (notices, homepage footer bar). */
  footer?: ReactNode;
  /** Empty-state content when there are no servers to show. */
  empty?: ServerListEmpty;
  className?: string;
};

/**
 * Shared server directory layout: optional search/filter form (above the list,
 * in a sidebar, or hidden), and the unified server list with optional sidebar
 * widgets in a non-sticky column beside it.
 */
export function ServerDirectory({
  result,
  basePath,
  params,
  countries = [],
  filtersPosition = "above",
  locked,
  defaultSort = "votes",
  showPagination = true,
  startRank,
  heading,
  sidebar,
  footer,
  empty,
  className,
}: ServerDirectoryProps) {
  const filters =
    filtersPosition === "none" ? null : (
      <ServerFilters
        params={params}
        countries={countries}
        action={basePath}
        resetHref={basePath}
        locked={locked}
        defaultSort={defaultSort}
        variant={filtersPosition === "above" ? "panel" : "sidebar"}
      />
    );

  const hasSidebarFilters = filtersPosition === "sidebar";
  const hasSidebarColumn = hasSidebarFilters || Boolean(sidebar);

  return (
    <section className={cn("section-pad", className)}>
      <div className="section-shell">
        {filtersPosition === "above" && filters && <div className="mb-6">{filters}</div>}

        <div
          className={cn(
            "grid items-start gap-6",
            hasSidebarColumn &&
              (hasSidebarFilters
                ? "lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-y-5"
                : "lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-y-5"),
          )}
        >
          {hasSidebarFilters && filters && (
            <aside aria-label="Filter servers" className="min-w-0 lg:col-start-2 lg:row-start-1">
              {filters}
            </aside>
          )}

          <div className={cn("min-w-0", hasSidebarColumn && "lg:col-start-1 lg:row-start-1 lg:row-span-2")}>
            {heading}
            <ServerList
              result={result}
              basePath={basePath}
              params={params}
              locked={locked}
              defaultSort={defaultSort}
              showPagination={showPagination}
              startRank={startRank}
              empty={empty}
            />
            {footer}
          </div>

          {sidebar && (
            <aside
              aria-label="More from the directory"
              className={cn(
                "min-w-0 space-y-5 lg:col-start-2",
                hasSidebarFilters ? "lg:row-start-2" : "lg:row-start-1",
              )}
            >
              {sidebar}
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
