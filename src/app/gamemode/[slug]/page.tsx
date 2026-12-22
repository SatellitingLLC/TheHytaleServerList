import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { ServerResults } from "@/components/server-results";
import { TagIcon } from "@/components/tag-icon";
import { PageHero } from "@/components/ui";
import { getServers } from "@/lib/data";
import { GAMEMODES, SERVER_PAGE_SIZE } from "@/lib/constants";
import { buildQuery, parseDirectoryParams, type RawSearchParams } from "@/lib/search-params";
import { formatNumber } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const mode = GAMEMODES.find((item) => item.slug === slug);
  if (!mode) return { title: "Gamemode not found" };
  return {
    title: `${mode.plural} — Best ${mode.name} Hytale Servers`,
    description: `${mode.description} Browse ${mode.name} Hytale servers ranked by player votes.`,
  };
}

export default async function GamemodePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<RawSearchParams>;
}) {
  const { slug } = await params;
  const mode = GAMEMODES.find((item) => item.slug === slug);
  if (!mode) notFound();

  const sp = await searchParams;
  const parsed = parseDirectoryParams(sp, "votes");
  const result = await getServers({
    tags: [mode.slug],
    sort: "votes",
    page: parsed.page,
    perPage: SERVER_PAGE_SIZE,
  });

  const siblings = GAMEMODES.filter((item) => item.slug !== mode.slug);

  return (
    <>
      <PageHero
        eyebrow="Gamemode directory"
        title={`${mode.name} Hytale Servers`}
        description={`${mode.hero} ${mode.description}`}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Gamemodes", href: "/gamemode" },
          { label: mode.name },
        ]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <TagIcon name={mode.icon} className="h-7 w-7" />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{formatNumber(result.count)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">
                {mode.name} {result.count === 1 ? "server" : "servers"} listed
              </p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {siblings.slice(0, 12).map((item) => (
            <Link key={item.slug} href={`/gamemode/${item.slug}`} className="chip">
              {item.name}
            </Link>
          ))}
          <Link href="/gamemode" className="chip border-primary/40 text-primary">
            All gamemodes <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </PageHero>

      <section className="section-pad !pt-8">
        <div className="section-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <ServerResults
              servers={result.servers}
              count={result.count}
              page={result.page}
              perPage={result.perPage}
              totalPages={result.totalPages}
              label={`${mode.name} servers`}
              emptyTitle={`No ${mode.name} servers yet`}
              emptyDescription={`Nobody has listed a ${mode.name} world yet. Try another gamemode or check back soon.`}
              buildHref={(page) => `/gamemode/${mode.slug}${buildQuery({ page: page > 1 ? page : undefined })}`}
            />
          </div>

          <aside className="surface-soft hidden rounded-3xl p-5 lg:block">
            <p className="eyebrow mb-2">About this gamemode</p>
            <h2 className="font-display text-xl font-extrabold">{mode.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-base-content/65">{mode.description}</p>
            <div className="divider-glow my-4" />
            <p className="text-xs leading-relaxed text-base-content/55">
              Looking for a specific combination? Combine {mode.name} with other tags, countries or
              versions in advanced search.
            </p>
            <Link href={`/find?tags=${mode.slug}`} className="btn btn-primary btn-sm mt-4 w-full rounded-xl font-bold">
              <Search className="h-4 w-4" aria-hidden="true" /> Filter by more tags
            </Link>
            <Link href="/tags" className="btn btn-ghost btn-sm mt-1 w-full rounded-xl font-bold text-primary">
              Browse all tags <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
