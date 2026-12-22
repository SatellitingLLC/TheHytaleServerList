import Link from "next/link";
import { ArrowRight, Info, SearchX, X } from "lucide-react";
import { BrowseToolbar } from "@/components/browse-toolbar";
import { DirectoryTabs } from "@/components/directory-tabs";
import { Pagination } from "@/components/pagination";
import { ServerRankCard } from "@/components/server-cards";
import { EmptyState, PageHero } from "@/components/ui";
import { getServers } from "@/lib/data";
import { SERVER_PAGE_SIZE, tagLabel, type ServerSort } from "@/lib/constants";
import {
  buildQuery,
  directoryPageHref,
  parseDirectoryParams,
  type RawSearchParams,
} from "@/lib/search-params";
import { formatNumber } from "@/lib/utils";

function removeFilterHref(
  basePath: string,
  params: ReturnType<typeof parseDirectoryParams>,
  remove: { kind: "q" | "country" | "version" | "status" | "tag"; value?: string },
) {
  const qs = buildQuery({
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
    sort: params.sort !== "votes" ? params.sort : undefined,
  });
  return `${basePath}${qs}`;
}

export async function ServerBrowseView({
  tab,
  title,
  eyebrow,
  description,
  defaultSort,
  searchParams,
  basePath,
  showSort = true,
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
  showSort?: boolean;
  pageOverride?: number;
  crumbs?: { label: string; href?: string }[];
}) {
  const parsed = parseDirectoryParams(searchParams, defaultSort);
  const page = pageOverride ?? parsed.page;
  const sort = showSort ? parsed.sort : defaultSort;

  const result = await getServers({
    q: parsed.q,
    tags: parsed.tags,
    country: parsed.country,
    version: parsed.version,
    status: parsed.status,
    sort,
    page,
    perPage: SERVER_PAGE_SIZE,
  });

  const hasFilters = Boolean(parsed.q || parsed.tags.length || parsed.country || parsed.version || parsed.status);
  const firstRank = (result.page - 1) * result.perPage + 1;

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

      <section className="section-pad !pt-8">
        <div className="section-shell">
          <BrowseToolbar
            action={basePath}
            params={{ ...parsed, sort }}
            showSort={showSort}
            total={result.count}
            page={result.page}
            perPage={result.perPage}
          />

          {hasFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-base-content/50">Active filters:</span>
              {parsed.q && (
                <Link href={removeFilterHref(basePath, parsed, { kind: "q" })} className="chip chip-active">
                  “{parsed.q}” <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {parsed.tags.map((tag) => (
                <Link key={tag} href={removeFilterHref(basePath, parsed, { kind: "tag", value: tag })} className="chip chip-active">
                  {tagLabel(tag)} <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              ))}
              {parsed.country && (
                <Link href={removeFilterHref(basePath, parsed, { kind: "country" })} className="chip chip-active">
                  {parsed.country} <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {parsed.version && (
                <Link href={removeFilterHref(basePath, parsed, { kind: "version" })} className="chip chip-active">
                  Hytale {parsed.version} <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              {parsed.status && (
                <Link href={removeFilterHref(basePath, parsed, { kind: "status" })} className="chip chip-active">
                  {parsed.status === "online" ? "Online" : "Offline"} <X className="h-3 w-3" aria-hidden="true" />
                </Link>
              )}
              <Link href={basePath} className="text-xs font-bold text-primary hover:underline">
                Clear all
              </Link>
            </div>
          )}

          {result.servers.length > 0 ? (
            <>
              <div className="mt-6 space-y-4">
                {result.servers.map((server, index) => (
                  <ServerRankCard key={server.id} server={server} rank={firstRank + index} />
                ))}
              </div>
              <Pagination
                className="mt-10"
                page={result.page}
                totalPages={result.totalPages}
                buildHref={(target) => directoryPageHref(basePath, { ...parsed, sort }, target, { includeSort: showSort })}
              />
            </>
          ) : (
            <EmptyState
              className="mt-6"
              icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
              title="No servers match those filters"
              description="Try removing a filter, searching for a different keyword, or explore every gamemode from the directory."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link href={basePath} className="btn btn-primary btn-sm rounded-xl font-bold">
                    Clear filters
                  </Link>
                  <Link href="/find" className="btn btn-outline btn-sm rounded-xl font-bold">
                    Advanced search
                  </Link>
                </div>
              }
            />
          )}

          <div className="surface-soft mt-10 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-base-content/65">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                Rankings reset on the first of each month and are driven by player votes — never by paid
                placement. Sponsored listings are always labelled.
              </span>
            </p>
            <Link href="/find" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
              Filter by gamemode, region &amp; more <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export const SERVER_COUNT_LABEL = (count: number) => `${formatNumber(count)} worlds`;
