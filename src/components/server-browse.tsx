import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { DirectoryTabs } from "@/components/directory-tabs";
import { ServerDirectory } from "@/components/server-directory";
import type { ServerListEmpty } from "@/components/server-list";
import { PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { SERVER_PAGE_SIZE, type ServerSort } from "@/lib/constants";
import { parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";

const BROWSE_EMPTY: ServerListEmpty = {
  title: "No servers match those filters",
  description:
    "Try removing a filter, searching for a different keyword, or explore every gamemode from the directory.",
  action: (
    <div className="flex flex-wrap justify-center gap-2">
      <Link href="/servers" className="btn btn-primary btn-sm rounded-xl font-bold">
        Clear filters
      </Link>
      <Link href="/find" className="btn btn-outline btn-sm rounded-xl font-bold">
        Advanced search
      </Link>
    </div>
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
    <Link href="/find" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
      Filter by gamemode, region &amp; more <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  </div>
);

export async function ServerBrowseView({
  tab,
  title,
  eyebrow,
  description,
  defaultSort,
  searchParams,
  basePath,
  pageOverride,
  crumbs,
}: {
  tab: string;
  title: string;
  eyebrow: string;
  description: string;
  defaultSort: ServerSort;
  searchParams: RawSearchParams;
  basePath: string;
  pageOverride?: number;
  crumbs?: { label: string; href?: string }[];
}) {
  const params = parseDirectoryParams(searchParams, defaultSort);
  const page = pageOverride ?? params.page;
  const [result, stats] = await Promise.all([
    getServers({
      q: params.q,
      tags: params.tags,
      country: params.country,
      version: params.version,
      status: params.status,
      sort: params.sort,
      page,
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
        crumbs={crumbs ?? [{ label: "Home", href: "/" }, { label: "Servers", href: "/servers" }, { label: title }]}
      >
        <DirectoryTabs active={tab} />
      </PageHero>

      <ServerDirectory
        className="section-pad !pt-8"
        result={result}
        basePath={basePath}
        params={params}
        countries={stats.countries}
        defaultSort={defaultSort}
        empty={BROWSE_EMPTY}
        footer={BROWSE_FOOTER}
      />
    </>
  );
}
