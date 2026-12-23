"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { PostCard } from "@/components/post-card";
import { PageHero } from "@/components/ui";
import { BLOG_CATEGORIES } from "@/lib/constants";
import type { PostRow } from "@/lib/types";
import { cn, formatDate, postPath } from "@/lib/utils";

const PER_PAGE = 6;

function blogHref(category: string, page: number) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

function readUrlState(): { category: string; page: number } {
  if (typeof window === "undefined") return { category: "", page: 1 };
  const params = new URLSearchParams(window.location.search);
  const rawCategory = params.get("category") ?? "";
  const category = (BLOG_CATEGORIES as readonly string[]).includes(rawCategory) ? rawCategory : "";
  const rawPage = Number.parseInt(params.get("page") ?? "", 10);
  const page = Number.isFinite(rawPage) && rawPage > 1 ? rawPage : 1;
  return { category, page };
}

function buildPages(current: number, total: number): (number | "ellipsis-l" | "ellipsis-r")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages: (number | "ellipsis-l" | "ellipsis-r")[] = [1];
  if (current > 3) pages.push("ellipsis-l");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let index = start; index <= end; index += 1) pages.push(index);
  if (current < total - 2) pages.push("ellipsis-r");
  pages.push(total);
  return pages;
}

export function BlogArchive({ posts }: { posts: PostRow[] }) {
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const sync = () => {
      const next = readUrlState();
      setCategory(next.category);
      setPage(next.page);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const filtered = category ? posts.filter((post) => post.category === category) : posts;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  const pagePosts = filtered.slice(start, start + PER_PAGE);
  const showFeatured = currentPage === 1 && !category && pagePosts.length > 3;
  const featured = showFeatured ? pagePosts[0] : null;
  const gridPosts = showFeatured ? pagePosts.slice(1) : pagePosts;
  const pages = buildPages(currentPage, totalPages);

  function navigate(nextCategory: string, nextPage: number) {
    const href = blogHref(nextCategory, nextPage);
    if (typeof window !== "undefined") window.history.pushState(null, "", href);
    setCategory(nextCategory);
    setPage(nextPage);
    if (nextPage !== currentPage && typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleNav(event: MouseEvent<HTMLAnchorElement>, nextCategory: string, nextPage: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(nextCategory, nextPage);
  }

  return (
    <>
      <PageHero
        eyebrow="Blog & news"
        title="Hytale News & Guides"
        description="News, game updates, server guides, and community spotlights related to Hytale. All articles are written by The Hytale Server List team."
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{posts.length}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">
                {posts.length === 1 ? "Article published" : "Articles published"}
              </p>
            </div>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href={blogHref("", 1)} onClick={(event) => handleNav(event, "", 1)} className={!category ? "chip chip-active" : "chip"}>
            All articles
          </Link>
          {BLOG_CATEGORIES.map((item) => (
            <Link
              key={item}
              href={blogHref(item, 1)}
              onClick={(event) => handleNav(event, item, 1)}
              className={category === item ? "chip chip-active" : "chip"}
            >
              {item}
            </Link>
          ))}
        </div>
      </PageHero>

      <section className="section-pad !pt-10">
        <div className="section-shell">
          {pagePosts.length === 0 ? (
            <div className="surface rounded-3xl p-12 text-center">
              {posts.length === 0 ? (
                <>
                  <h2 className="font-display text-2xl font-bold">No articles have been published yet</h2>
                  <p className="mt-2 text-sm text-base-content/60">Check back for new guides and updates.</p>
                </>
              ) : (
                <>
                  <h2 className="font-display text-2xl font-bold">No articles in this category yet</h2>
                  <p className="mt-2 text-sm text-base-content/60">Try another category or browse all articles.</p>
                  <Link
                    href="/blog"
                    onClick={(event) => handleNav(event, "", 1)}
                    className="btn btn-primary btn-sm mt-4 rounded-xl font-bold"
                  >
                    All articles
                  </Link>
                </>
              )}
            </div>
          ) : (
            <>
              {featured && (
                <article className="surface card-lift group mb-6 grid overflow-hidden rounded-[2rem] lg:grid-cols-[1.1fr_0.9fr]">
                  <Link href={postPath(featured)} className="relative block min-h-[16rem] overflow-hidden bg-base-300 lg:min-h-[24rem]" aria-label={featured.title}>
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
                      <span suppressHydrationWarning>{formatDate(featured.published_at)}</span>
                      <span className="opacity-40">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" /> {featured.read_minutes} min read
                      </span>
                    </div>
                    <Link href={postPath(featured)} className="mt-4 block">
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
                      <Link href={postPath(featured)} className="btn btn-primary btn-sm rounded-xl font-bold">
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

              {totalPages > 1 && (
                <nav aria-label="Pagination" className="mt-10 flex flex-col items-center gap-3">
                  <div className="join surface-soft overflow-hidden rounded-2xl">
                    {currentPage > 1 ? (
                      <Link
                        href={blogHref(category, currentPage - 1)}
                        onClick={(event) => handleNav(event, category, currentPage - 1)}
                        className="btn btn-ghost join-item btn-sm gap-1 rounded-none px-3 font-bold"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Prev
                      </Link>
                    ) : (
                      <span className="btn btn-ghost join-item btn-sm pointer-events-none gap-1 rounded-none px-3 font-bold opacity-35">
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Prev
                      </span>
                    )}
                    {pages.map((entry) =>
                      typeof entry === "number" ? (
                        <Link
                          key={entry}
                          href={blogHref(category, entry)}
                          onClick={(event) => handleNav(event, category, entry)}
                          aria-current={entry === currentPage ? "page" : undefined}
                          className={cn(
                            "btn join-item btn-sm min-w-9 rounded-none border-0 font-bold",
                            entry === currentPage ? "btn-primary" : "btn-ghost",
                          )}
                        >
                          {entry}
                        </Link>
                      ) : (
                        <span key={entry} className="btn btn-ghost join-item btn-sm pointer-events-none min-w-7 rounded-none border-0 opacity-50">
                          …
                        </span>
                      ),
                    )}
                    {currentPage < totalPages ? (
                      <Link
                        href={blogHref(category, currentPage + 1)}
                        onClick={(event) => handleNav(event, category, currentPage + 1)}
                        className="btn btn-ghost join-item btn-sm gap-1 rounded-none px-3 font-bold"
                        aria-label="Next page"
                      >
                        Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="btn btn-ghost join-item btn-sm pointer-events-none gap-1 rounded-none px-3 font-bold opacity-35">
                        Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-base-content/50">
                    Page {currentPage} of {totalPages}
                  </p>
                </nav>
              )}
            </>
          )}

          <div className="surface-soft mt-12 flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-3">
              <span className="icon-tile shrink-0">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-extrabold">How this site works</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/65">
                  Read how server listings are added and managed, how rankings work, and how we handle sponsored
                  placements.
                </p>
              </div>
            </div>
            <Link href="/about" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
              About the site
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
