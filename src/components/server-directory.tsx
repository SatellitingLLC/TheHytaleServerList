import type { ReactNode } from "react";
import { ServerFilters } from "@/components/server-filters";
import { ServerList, type ServerListEmpty } from "@/components/server-list";
import type { ServerSort } from "@/lib/constants";
import type { DirectoryParams } from "@/lib/search-params";
import type { ServerListResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ServerDirectoryProps = {
  /** Servers, total count and pagination metadata for the current directory query. */
  result: ServerListResult;
  /** Route; filter chips, reset and pagination link back to it (e.g. /servers). */
  basePath: string;
  /** Active query state; prefills the filter form, chips and pagination links. */
  params: DirectoryParams;
  /** Countries shown in the filter panel. */
  countries?: readonly { name: string; count: number }[];
  /**
   * Where the shared search/filter form renders:
   * - "above": a full-width panel above the list (default, used by /servers)
   * - "none": no filter form (homepage)
   */
  filtersPosition?: "above" | "none";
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
 * Shared server directory layout: optional search/filter panel above the list,
 * and the unified server list with optional sidebar widgets beside it.
 */
export function ServerDirectory({
  result,
  basePath,
  params,
  countries = [],
  filtersPosition = "above",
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
        defaultSort={defaultSort}
      />
    );

  return (
    <section className={cn("section-pad", className)}>
      <div className="section-shell">
        {filters && <div className="mb-6">{filters}</div>}

        <div
          className={cn(
            "grid items-start gap-6",
            sidebar && "lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-y-5",
          )}
        >
          <div className="min-w-0">
            {heading}
            <ServerList
              result={result}
              basePath={basePath}
              params={params}
              defaultSort={defaultSort}
              showPagination={showPagination}
              startRank={startRank}
              empty={empty}
            />
            {footer}
          </div>

          {sidebar && (
            <aside aria-label="More from the directory" className="min-w-0 space-y-5">
              {sidebar}
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
