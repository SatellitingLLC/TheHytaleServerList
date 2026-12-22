import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ServerResults } from "@/components/server-results";
import { PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { SERVER_PAGE_SIZE, VERSIONS } from "@/lib/constants";
import { buildQuery, parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";
import { formatNumber, versionFromSlug, versionToSlug } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const version = versionFromSlug(slug);
  return {
    title: `Hytale ${version} Servers`,
    description: `Browse Hytale servers running version ${version}, ranked by player votes. Find a compatible world for your game client.`,
  };
}

export default async function VersionPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const version = versionFromSlug(slug);
  if (!/^\d+\.\d+\.\d+$/.test(version)) notFound();

  const sp = await searchParams;
  const parsed = parseDirectoryParams(sp, "votes");
  const [result, stats] = await Promise.all([
    getServers({ version, sort: "votes", page: parsed.page, perPage: SERVER_PAGE_SIZE }),
    getDirectoryStats(),
  ]);

  if (!VERSIONS.includes(version) && result.count === 0 && !stats.versions.some((v) => v.version === version)) {
    notFound();
  }

  return (
    <>
      <PageHero
        eyebrow="Version directory"
        title={`Hytale ${version} Servers`}
        description={`Worlds listed for Hytale ${version}. Make sure your game client matches this version before connecting, then copy an IP and jump in.`}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Versions", href: "/versions" },
          { label: version },
        ]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 font-display text-sm font-extrabold text-primary">
              {version.split(".").slice(0, 2).join(".")}
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{formatNumber(result.count)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">
                {result.count === 1 ? "server" : "servers"} on {version}
              </p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {stats.versions
            .filter((item) => item.version !== version)
            .map((item) => (
              <Link key={item.version} href={`/version/${versionToSlug(item.version)}`} className="chip">
                Hytale {item.version} <span className="opacity-55">{item.count}</span>
              </Link>
            ))}
          <Link href="/versions" className="chip border-primary/40 text-primary">
            All versions <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section className="section-pad !pt-8">
        <div className="section-shell">
          <ServerResults
            servers={result.servers}
            count={result.count}
            page={result.page}
            perPage={result.perPage}
            totalPages={result.totalPages}
            label={`Hytale ${version} servers`}
            emptyTitle={`No servers on Hytale ${version} yet`}
            emptyDescription="Try another version or check back soon — servers update to new Hytale releases regularly."
            buildHref={(page) => `/version/${slug}${buildQuery({ page: page > 1 ? page : undefined })}`}
          />
          <div className="surface-soft mt-10 flex flex-col gap-3 rounded-2xl p-5 text-sm text-base-content/65 sm:flex-row sm:items-center sm:justify-between">
            <p>Using a different Hytale version? Find every compatible world from the version directory.</p>
            <Link href="/versions" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
              Compare versions
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
