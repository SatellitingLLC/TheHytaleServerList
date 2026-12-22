import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { Pagination } from "@/components/pagination";
import { PostCard } from "@/components/post-card";
import { PageHero } from "@/components/ui";
import { getPosts } from "@/lib/data";
import { BLOG_CATEGORIES } from "@/lib/constants";
import { buildQuery, firstParam, type RawSearchParams } from "@/lib/search-params";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hytale News, Patch Notes & Guides",
  description:
    "Read the latest Hytale news, update breakdowns, server guides and community stories — written and reviewed by The Hytale Server List admin team.",
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number.parseInt(firstParam(sp.page), 10) || 1);
  const categoryRaw = firstParam(sp.category);
  const category = BLOG_CATEGORIES.includes(categoryRaw) ? categoryRaw : "";
  const result = await getPosts({ page, perPage: 6, category });

  const showFeatured = page === 1 && !category && result.posts.length > 3;
  const featured = showFeatured ? result.posts[0] : null;
  const gridPosts = showFeatured ? result.posts.slice(1) : result.posts;

  return (
    <>
      <PageHero
        eyebrow="The admin journal"
        title="Hytale News & Guides"
        description="Patch breakdowns, connection troubleshooting, server spotlights and practical guides for getting the most out of Orbis. Every article is written and reviewed by our admin team."
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Admin-authored only</p>
              <p className="mt-0.5 text-xs text-base-content/55">No user posts. Ever.</p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href="/blog" className={!category ? "chip chip-active" : "chip"}>
            All articles
          </Link>
          {BLOG_CATEGORIES.map((item) => (
            <Link key={item} href={`/blog${buildQuery({ category: item })}`} className={category === item ? "chip chip-active" : "chip"}>
              {item}
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="section-pad !pt-10">
        <div className="section-shell">
          {result.posts.length === 0 ? (
            <div className="surface rounded-3xl p-12 text-center">
              <h2 className="font-display text-2xl font-bold">No articles in this category yet</h2>
              <p className="mt-2 text-sm text-base-content/60">Try another category or browse all articles.</p>
              <Link href="/blog" className="btn btn-primary btn-sm mt-4 rounded-xl font-bold">
                All articles
              </Link>
            </div>
          ) : (
            <>
              {featured && (
                <article className="surface card-lift group mb-6 grid overflow-hidden rounded-[2rem] lg:grid-cols-[1.1fr_0.9fr]">
                  <Link href={`/blog/${featured.slug}`} className="relative block min-h-[16rem] overflow-hidden bg-base-300 lg:min-h-[24rem]" aria-label={featured.title}>
                    {featured.cover_url ? (
                      <img
                        src={featured.cover_url}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="banner-fallback absolute inset-0 grid place-items-center">
                        <span className="relative z-10 px-8 text-center font-display text-3xl font-extrabold text-white">{featured.title}</span>
                      </div>
                    )}
                    <span className="chip chip-glass absolute left-4 top-4">
                      <Sparkles className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" /> Latest article
                    </span>
                  </Link>
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-base-content/55">
                      <span className="chip border-primary/30 bg-primary/10 text-primary">{featured.category}</span>
                      <span>{formatDate(featured.published_at)}</span>
                      <span className="opacity-40">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" /> {featured.read_minutes} min read
                      </span>
                    </div>
                    <Link href={`/blog/${featured.slug}`} className="mt-4 block">
                      <h2 className="font-display text-3xl font-extrabold leading-[1.12] tracking-tight transition-colors group-hover:text-primary sm:text-4xl">
                        {featured.title}
                      </h2>
                    </Link>
                    <p className="mt-4 text-sm leading-relaxed text-base-content/65 sm:text-base">{featured.excerpt}</p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-base-content/55">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/12 text-primary">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        </span>
                        {featured.author_name}
                      </span>
                      <Link href={`/blog/${featured.slug}`} className="btn btn-primary btn-sm rounded-xl font-bold">
                        Read article <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {gridPosts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>

              <Pagination
                className="mt-10"
                page={result.page}
                totalPages={result.totalPages}
                buildHref={(target) => `/blog${buildQuery({ page: target > 1 ? target : undefined, category: category || undefined })}`}
              />
            </>
          )}

          <div className="surface-soft mt-12 flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-3">
              <span className="icon-tile shrink-0">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold">Editorial standards</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/65">
                  Articles on The Hytale Server List are authored exclusively by our admin team. Player
                  accounts can vote and review servers, but cannot publish or edit blog posts.
                </p>
              </div>
            </div>
            <Link href="/about" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
              About the team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
