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
  /** Active query state; prefills the sidebar filter form and summary. */
  params: DirectoryParams;
  /** Countries shown in the sidebar Location filter. */
  countries: readonly { name: string; count: number }[];
  /** Route the sidebar filter form submits to when it differs from `basePath` (e.g. homepage -> /find). */
  filtersAction?: string;
  /** Fixed taxonomy filters the sidebar displays as locked. */
  locked?: LockedFilters;
  /** Sort used when `sort` is not present in the URL. */
  defaultSort?: ServerSort;
  /** Show the results summary and active filter chips above the list (off for the homepage). */
  showSummary?: boolean;
  /** Render pagination under the list when there is more than one page. */
  showPagination?: boolean;
  /** Rank printed on the first card. Derived from `page`/`perPage` when omitted. */
  startRank?: number;
  /** Optional intro above the list inside the main column. */
  heading?: ReactNode;
  /** Optional widgets rendered below the filter panel in the sidebar. */
  sidebar?: ReactNode;
  /** Optional content below the list/pagination (notices, homepage footer bar). */
  footer?: ReactNode;
  /** Empty-state content when there are no servers to show. */
  empty?: ServerListEmpty;
  className?: string;
};

/**
 * Shared two-column server directory layout: the same filter panel in a
 * non-sticky sidebar (right on desktop, leading on mobile), optional extra
 * sidebar widgets, and the unified server list in the main column.
 */
export function ServerDirectory({
  result,
  basePath,
  params,
  countries,
  filtersAction = basePath,
  locked,
  defaultSort = "votes",
  showSummary = true,
  showPagination = true,
  startRank,
  heading,
  sidebar,
  footer,
  empty,
  className,
}: ServerDirectoryProps) {
  return (
    <section className={cn("section-pad", className)}>
      <div className="section-shell">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-y-5">
          <aside aria-label="Filter servers" className="min-w-0 lg:col-start-2 lg:row-start-1">
            <ServerFilters
              params={params}
              countries={countries}
              action={filtersAction}
              resetHref={basePath}
              locked={locked}
            />
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-1 lg:row-span-2">
            {heading}
            <ServerList
              result={result}
              basePath={basePath}
              params={params}
              locked={locked}
              defaultSort={defaultSort}
              showSummary={showSummary}
              showPagination={showPagination}
              startRank={startRank}
              empty={empty}
            />
            {footer}
          </div>

          {sidebar && (
            <aside aria-label="More from the directory" className="min-w-0 space-y-5 lg:col-start-2 lg:row-start-2">
              {sidebar}
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
