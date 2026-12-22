import type { Metadata } from "next";
import Link from "next/link";
import { SearchX, X } from "lucide-react";
import { DirectoryTabs } from "@/components/directory-tabs";
import { Pagination } from "@/components/pagination";
import { ServerFilters } from "@/components/server-filters";
import { ServerRankCard } from "@/components/server-cards";
import { EmptyState, PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { SERVER_PAGE_SIZE, tagLabel } from "@/lib/constants";
import {
  buildQuery,
  directoryPageHref,
  hasActiveFilters,
  parseDirectoryParams,
  type DirectoryParams,
  type RawSearchParams,
} from "@/lib/search-params";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Advanced Hytale Server Search & Filters",
  description:
    "Find the perfect Hytale server with advanced filters: gamemode, tag, country, version, online status and sort order. Compare every listed world.",
};

function hrefWithout(
  params: DirectoryParams,
  remove: { kind: "q" | "country" | "version" | "status" | "tag" | "sort"; value?: string },
) {
  return `/find${buildQuery({
    q: remove.kind === "q" ? undefined : params.q || undefined,
    tags:
      remove.kind === "tag"
        ? params.tags.filter((tag) => tag !== remove.value)
        : params.tags.length
          ? params.tags
          : undefined,
    country: remove.kind === "country" ? undefined : params.country || undefined,
    version: remove.kind === "version" ? undefined : params.version || undefined,
    status: remove.kind === "status" ? undefined : params.status || undefined,
    sort: remove.kind === "sort" || params.sort === "votes" ? undefined : params.sort,
  })}`;
}

export default async function FindServersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const params = parseDirectoryParams(sp, "votes");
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

  const active = hasActiveFilters(params);
  const firstRank = (result.page - 1) * result.perPage + 1;
  const activeCount =
    (params.q ? 1 : 0) + params.tags.length + (params.country ? 1 : 0) + (params.version ? 1 : 0) + (params.status ? 1 : 0);

  return (
    <>
      <PageHero
        eyebrow="Advanced search"
        title="Find your perfect server"
        description="Match worlds to your playstyle. Search by name, combine gamemodes and tags, narrow by country or version, and choose how results are ranked."
        crumbs={[{ label: "Home", href: "/" }, { label: "Servers", href: "/servers" }, { label: "Advanced Search" }]}
      >
        <DirectoryTabs active="find" />
      </PageHero>

      <section className="section-pad !pt-8">
        <div className="section-shell grid items-start gap-6 lg:grid-cols-[19.5rem_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-28">
            <ServerFilters
              params={params}
              countries={stats.countries.map((country) => ({ name: country.name, count: country.count }))}
              action="/find"
              showSort
            />
          </aside>

          <div className="min-w-0">
            <div className="surface-soft flex flex-col gap-3 rounded-2xl px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-lg font-extrabold leading-tight">
                  {result.count === 0 ? "No servers found" : `${formatNumber(result.count)} ${result.count === 1 ? "server" : "servers"} found`}
                </p>
                <p className="mt-0.5 text-xs text-base-content/55">
                  {activeCount > 0 ? `${activeCount} active ${activeCount === 1 ? "filter" : "filters"} applied` : "Showing every published world in the directory"}
                </p>
              </div>
              {active && (
                <Link href="/find" className="btn btn-ghost btn-xs self-start rounded-lg font-bold text-primary sm:self-auto">
                  Clear all filters
                </Link>
              )}
            </div>

            {active && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {params.q && (
                  <Link href={hrefWithout(params, { kind: "q" })} className="chip chip-active">
                    “{params.q}” <X className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
                {params.tags.map((tag) => (
                  <Link key={tag} href={hrefWithout(params, { kind: "tag", value: tag })} className="chip chip-active">
                    {tagLabel(tag)} <X className="h-3 w-3" aria-hidden="true" />
                  </Link>
                ))}
                {params.country && (
                  <Link href={hrefWithout(params, { kind: "country" })} className="chip chip-active">
                    {params.country} <X className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
                {params.version && (
                  <Link href={hrefWithout(params, { kind: "version" })} className="chip chip-active">
                    Hytale {params.version} <X className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
                {params.status && (
                  <Link href={hrefWithout(params, { kind: "status" })} className="chip chip-active">
                    {params.status === "online" ? "Online only" : "Offline only"} <X className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
                {params.sort !== "votes" && (
                  <Link href={hrefWithout(params, { kind: "sort" })} className="chip chip-active">
                    Sort: {params.sort.replaceAll("_", " ")} <X className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}

            {result.servers.length > 0 ? (
              <>
                <div className="mt-5 space-y-4">
                  {result.servers.map((server, index) => (
                    <ServerRankCard key={server.id} server={server} rank={firstRank + index} />
                  ))}
                </div>
                <Pagination
                  className="mt-10"
                  page={result.page}
                  totalPages={result.totalPages}
                  buildHref={(target) => directoryPageHref("/find", params, target)}
                />
              </>
            ) : (
              <EmptyState
                className="mt-5"
                icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
                title="Nothing matched those filters"
                description="Try broadening your search: remove a gamemode, allow any version, or clear the keyword. New worlds are added regularly."
                action={
                  <Link href="/find" className="btn btn-primary btn-sm rounded-xl font-bold">
                    Reset all filters
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
