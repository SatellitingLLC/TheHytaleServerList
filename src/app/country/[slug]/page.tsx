import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { ServerDirectory } from "@/components/server-directory";
import { Flag, PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { COUNTRY_BY_CODE, COUNTRY_ROUTE_ALIASES, SERVER_PAGE_SIZE } from "@/lib/constants";
import { parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";
import { countryToSlug, formatNumber } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

async function resolveCountry(slug: string) {
  const stats = await getDirectoryStats();
  const normalized = slug.toLowerCase();
  const alias = COUNTRY_ROUTE_ALIASES[normalized];
  const found =
    stats.countries.find((country) => countryToSlug(country.name) === normalized) ??
    stats.countries.find((country) => country.code.toLowerCase() === normalized) ??
    (alias ? stats.countries.find((country) => country.code === alias) : undefined);
  return { stats, country: found ?? null, alias };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const { country, alias } = await resolveCountry(slug);
  const name = country?.name ?? (alias ? COUNTRY_BY_CODE.get(alias)?.name : undefined) ?? "Hytale";
  return {
    title: `Hytale Servers in ${name}`,
    description: `Browse Hytale servers hosted in ${name}, ranked by player votes. Find a local community with low latency and players in your timezone.`,
  };
}

export default async function CountryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const { stats, country } = await resolveCountry(slug);
  if (!country) notFound();

  const sp = await searchParams;
  const query = parseDirectoryParams(sp, "votes");
  const basePath = `/country/${countryToSlug(country.name)}`;
  const result = await getServers({
    q: query.q,
    tags: query.tags,
    country: country.name,
    version: query.version,
    status: query.status,
    sort: query.sort,
    page: query.page,
    perPage: SERVER_PAGE_SIZE,
  });

  return (
    <>
      <PageHero
        eyebrow="Country directory"
        title={
          <span className="flex flex-wrap items-center gap-4">
            <span className="inline-flex h-14 w-20 items-center justify-center rounded-2xl border border-base-content/10 bg-base-100/70 shadow-sm sm:h-16 sm:w-24">
              <Flag code={country.code} className="h-9 w-14 rounded-lg sm:h-10 sm:w-16" />
            </span>
            <span>Hytale Servers in {country.name}</span>
          </span>
        }
        description={`Worlds hosted in ${country.name}. Playing on a nearby server keeps your connection responsive and puts you online alongside players in your timezone.`}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Countries", href: "/countries" },
          { label: country.name },
        ]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{formatNumber(result.count)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">
                servers &middot; {formatNumber(country.players)} players online
              </p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {stats.countries
            .filter((item) => item.code !== country.code)
            .slice(0, 10)
            .map((item) => (
              <Link key={item.code} href={`/country/${countryToSlug(item.name)}`} className="chip">
                <Flag code={item.code} /> {item.name}
              </Link>
            ))}
          <Link href="/countries" className="chip border-primary/40 text-primary">
            All countries <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <ServerDirectory
        className="section-pad !pt-8"
        result={result}
        basePath={basePath}
        params={query}
        locked={{ country: country.name }}
        countries={stats.countries}
        defaultSort="votes"
        empty={{
          title: `No servers in ${country.name} yet`,
          description: "Try another country or browse all servers in the directory.",
          action: (
            <div className="flex flex-wrap justify-center gap-2">
              <Link href={basePath} className="btn btn-primary btn-sm rounded-xl font-bold">
                Clear filters
              </Link>
              <Link href="/find" className="btn btn-outline btn-sm rounded-xl font-bold">
                Advanced search
              </Link>
            </div>
          ),
        }}
        sidebar={
          <div className="surface-soft rounded-3xl p-5">
            <p className="eyebrow mb-2">Find your fit</p>
            <h2 className="font-display text-xl font-extrabold">More in {country.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-base-content/65">
              Combine location with gamemode, version or online status to narrow the list to the perfect local
              world.
            </p>
            <div className="mt-4 space-y-2">
              <Link
                href={`/find?country=${encodeURIComponent(country.name)}`}
                className="btn btn-primary btn-sm w-full rounded-xl font-bold"
              >
                <Search className="h-4 w-4" aria-hidden="true" /> Filter these servers
              </Link>
              <Link href="/versions" className="btn btn-outline btn-sm w-full rounded-xl font-bold">
                Check your version
              </Link>
            </div>
          </div>
        }
      />
    </>
  );
}
