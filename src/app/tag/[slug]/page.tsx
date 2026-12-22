import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { ServerDirectory } from "@/components/server-directory";
import { TagIcon } from "@/components/tag-icon";
import { PageHero } from "@/components/ui";
import { getDirectoryStats, getServers } from "@/lib/data";
import { ALL_TAGS, SERVER_PAGE_SIZE, getTagInfo, tagLabel } from "@/lib/constants";
import { parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";
import { formatNumber, titleCase } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const info = getTagInfo(slug);
  const label = info?.name ?? titleCase(slug.replaceAll("-", " "));
  return {
    title: `${label} Hytale Servers`,
    description: info?.description ?? `Browse Hytale servers tagged with ${label}, ranked by player votes.`,
  };
}

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const normalized = slug.toLowerCase();
  if (!/^[a-z0-9-]+$/.test(normalized)) notFound();

  const sp = await searchParams;
  const query = parseDirectoryParams(sp, "votes");
  const tags = Array.from(new Set([normalized, ...query.tags]));
  const basePath = `/tag/${normalized}`;
  const [result, stats] = await Promise.all([
    getServers({
      q: query.q,
      tags,
      country: query.country,
      version: query.version,
      status: query.status,
      sort: query.sort,
      page: query.page,
      perPage: SERVER_PAGE_SIZE,
    }),
    getDirectoryStats(),
  ]);

  const info = getTagInfo(normalized);
  if (!info && !stats.tags.some((entry) => entry.tag === normalized)) notFound();

  const label = info?.name ?? tagLabel(normalized);
  const description = info?.description ?? `Worlds in the directory that carry the “${label.toLowerCase()}” tag.`;
  const related = ALL_TAGS.filter((tag) => tag.slug !== normalized).slice(0, 14);

  return (
    <>
      <PageHero
        eyebrow="Tag directory"
        title={`${label} Hytale Servers`}
        description={description}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Tags", href: "/tags" },
          { label },
        ]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <TagIcon name={info?.icon ?? "Sparkles"} className="h-7 w-7" />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{formatNumber(result.count)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">
                {result.count === 1 ? "server" : "servers"} with this tag
              </p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {related.map((tag) => (
            <Link key={tag.slug} href={`/tag/${tag.slug}`} className="chip">
              {tag.name}
            </Link>
          ))}
          <Link href="/tags" className="chip border-primary/40 text-primary">
            All tags <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <ServerDirectory
        className="section-pad !pt-8"
        result={result}
        basePath={basePath}
        params={query}
        locked={{ tag: normalized }}
        countries={stats.countries}
        defaultSort="votes"
        empty={{
          title: `No servers tagged “${label}” yet`,
          description: "Try a related tag or use advanced search to combine multiple filters.",
          action: (
            <Link href={basePath} className="btn btn-primary btn-sm rounded-xl font-bold">
              Clear filters
            </Link>
          ),
        }}
        sidebar={
          <div className="surface-soft rounded-3xl p-5">
            <p className="eyebrow mb-2">Explore further</p>
            <h2 className="font-display text-xl font-extrabold">Combine tags</h2>
            <p className="mt-2 text-sm leading-relaxed text-base-content/65">
              Want a {label} server with a specific feature or in your region? Add more filters in advanced search
              or browse by country and version.
            </p>
            <div className="mt-4 space-y-2">
              <Link href={`/find?tags=${normalized}`} className="btn btn-primary btn-sm w-full rounded-xl font-bold">
                <Search className="h-4 w-4" aria-hidden="true" /> Filter {label} servers
              </Link>
              <Link href="/countries" className="btn btn-outline btn-sm w-full rounded-xl font-bold">
                Browse by country
              </Link>
              <Link href="/versions" className="btn btn-ghost btn-sm w-full rounded-xl font-bold">
                Browse by version
              </Link>
            </div>
          </div>
        }
      />
    </>
  );
}
