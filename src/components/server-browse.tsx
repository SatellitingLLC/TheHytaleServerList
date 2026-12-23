import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { ServerDirectory } from "@/components/server-directory";
import type { ServerListEmpty } from "@/components/server-list";
import { PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { SERVER_PAGE_SIZE, type ServerSort } from "@/lib/constants";
import { parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";

const BROWSE_EMPTY_UNFILTERED: ServerListEmpty = {
  title: "No servers listed yet",
  description: "New listings appear here as soon as they are published.",
};

const BROWSE_EMPTY_FILTERED: ServerListEmpty = {
  title: "No servers match those filters",
  description: "Try removing a filter or searching for a different keyword.",
  action: (
    <Link href="/servers" className="btn btn-primary btn-sm rounded-xl font-bold">
      Clear filters
    </Link>
  ),
};

const BROWSE_FOOTER = (
  <div className="surface-soft mt-10 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
    <p className="flex items-start gap-2.5 text-sm leading-relaxed text-base-content/65">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <span>
        Rankings reset on the first of each month and are driven by player votes &mdash; never by paid placement.
        Sponsored listings are always labelled.
      </span>
    </p>
    <Link href="/gamemode" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
      Browse by gamemode <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  </div>
);

export async function ServerBrowseView({
  title,
  eyebrow,
  description,
  defaultSort,
  searchParams,
  basePath,
}: {
  title: string;
  eyebrow: string;
  description: string;
  defaultSort: ServerSort;
  searchParams: RawSearchParams;
  basePath: string;
}) {
  const params = parseDirectoryParams(searchParams, defaultSort);
  const hasFilters = Boolean(
    params.q || params.tags.length > 0 || params.country || params.version || params.status,
  );
  const [result, stats] = await Promise.all([
    getServers({
      q: params.q,
      tags: params.tags,
      country: params.country,
      version: params.version,
      status: params.status,
      sort: params.sort,
      page: params.page,
      perPage: SERVER_PAGE_SIZE,
    }),
    getDirectoryStats(),
  ]);

  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        description={description}
        crumbs={[{ label: "Home", href: "/" }, { label: "Servers", href: "/servers" }, { label: title }]}
      />

      <ServerDirectory
        className="section-pad !pt-8"
        result={result}
        basePath={basePath}
        params={params}
        countries={stats.countries}
        filtersPosition="above"
        defaultSort={defaultSort}
        empty={hasFilters ? BROWSE_EMPTY_FILTERED : BROWSE_EMPTY_UNFILTERED}
        footer={BROWSE_FOOTER}
      />
    </>
  );
}
