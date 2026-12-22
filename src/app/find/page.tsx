import type { Metadata } from "next";
import Link from "next/link";
import { DirectoryTabs } from "@/components/directory-tabs";
import { ServerDirectory } from "@/components/server-directory";
import { PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { SERVER_PAGE_SIZE } from "@/lib/constants";
import { parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Advanced Hytale Server Search & Filters",
  description:
    "Find the perfect Hytale server with advanced filters: gamemode, tag, country, version, online status and sort order. Compare every listed world.",
};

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

      <ServerDirectory
        className="section-pad !pt-8"
        result={result}
        basePath="/find"
        params={params}
        countries={stats.countries}
        defaultSort="votes"
        empty={{
          title: "Nothing matched those filters",
          description:
            "Try broadening your search: remove a gamemode, allow any version, or clear the keyword. New worlds are added regularly.",
          action: (
            <Link href="/find" className="btn btn-primary btn-sm rounded-xl font-bold">
              Reset all filters
            </Link>
          ),
        }}
      />
    </>
  );
}
