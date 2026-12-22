import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, ShieldCheck } from "lucide-react";
import { AdminPostEditLink } from "@/components/admin-quick-links";
import { CopyTextButton } from "@/components/copy-text-button";
import { Markdown } from "@/components/markdown";
import { PostCard } from "@/components/post-card";
import { Breadcrumbs, SectionHeading } from "@/components/ui";
import { getPostByNumber, getPublishedPostRefs, getRelatedPosts } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/env";
import { formatDate, getInitials, postPath } from "@/lib/utils";

export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = 300;

type Params = Promise<{ number: string; slug?: string[] }>;

function parsePostNumber(raw: string) {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const value = Number.parseInt(raw, 10);
  return Number.isSafeInteger(value) ? value : null;
}

export async function generateStaticParams(): Promise<{ number: string; slug?: string[] }[]> {
  const posts = await getPublishedPostRefs();
  return posts.flatMap((post) => {
    const number = String(post.post_number);
    // `slug: []` generates the bare /blog/<number> URL; an empty catch-all is
    // treated as omitted by Next's static path interpolation.
    return [
      { number, slug: [post.slug] },
      { number, slug: [] },
    ];
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { number } = await params;
  const postNumber = parsePostNumber(number);
  if (!postNumber) return { title: "Article not found" };
  const post = await getPostByNumber(postNumber);
  if (!post) return { title: "Article not found" };

  const canonical = postPath(post);
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      authors: [post.author_name],
      images: post.cover_url ? [{ url: post.cover_url }] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { number } = await params;
  const postNumber = parsePostNumber(number);
  if (!postNumber) notFound();
  const post = await getPostByNumber(postNumber);
  if (!post) notFound();

  const related = await getRelatedPosts(post);
  const canonicalPath = postPath(post);
  const shareUrl = `${getSiteUrl()}${canonicalPath}`;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.published_at,
    dateModified: post.updated_at,
    url: shareUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": shareUrl },
    author: { "@type": "Organization", name: post.author_name },
    publisher: { "@type": "Organization", name: "The Hytale Server List" },
    image: post.cover_url
      ? [
          /^https?:\/\//.test(post.cover_url)
            ? post.cover_url
            : `${getSiteUrl()}${post.cover_url.startsWith("/") ? post.cover_url : `/${post.cover_url}`}`,
        ]
      : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
      />

      <article>
        <header className="hero-shell border-b border-base-content/10">
          <div className="section-shell max-w-4xl pb-10 pt-7 text-center">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Blog", href: "/blog" },
                { label: post.category },
              ]}
              className="justify-center"
            />

            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <span className="chip border-primary/30 bg-primary/10 text-primary">{post.category}</span>
              {!post.published && <span className="chip border-warning/40 text-warning">Draft preview</span>}
            </div>

            <h1 className="mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl">
              {post.title}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-base-content/65 sm:text-lg">
              {post.excerpt}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-semibold text-base-content/60">
              <span className="inline-flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 font-display text-xs font-extrabold text-primary">
                  {getInitials(post.author_name)}
                </span>
                <span className="text-left">
                  <span className="block text-sm font-bold text-base-content">{post.author_name}</span>
                  <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-base-content/45">
                    <ShieldCheck className="h-3 w-3 text-primary" aria-hidden="true" /> Admin team
                  </span>
                </span>
              </span>
              <span className="hidden h-7 w-px bg-base-content/10 sm:block" />
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 opacity-55" aria-hidden="true" /> {formatDate(post.published_at, { month: "long", day: "numeric", year: "numeric" })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 opacity-55" aria-hidden="true" /> {post.read_minutes} min read
              </span>
            </div>

            <div className="mt-5">
              <AdminPostEditLink postId={post.id} />
            </div>
          </div>

          {post.cover_url && (
            <div className="section-shell max-w-5xl pb-10">
              <div className="surface-strong overflow-hidden rounded-[2rem] p-2">
                <img
                  src={post.cover_url}
                  alt={`Cover image for ${post.title}`}
                  className="aspect-[16/8] w-full rounded-[1.5rem] object-cover"
                />
              </div>
            </div>
          )}
        </header>

        <div className="section-pad !pt-10">
          <div className="section-shell max-w-4xl">
            <div className="surface rounded-[2rem] p-6 sm:p-10 lg:p-12">
              <Markdown content={post.content} />
            </div>

            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/blog" className="btn btn-ghost btn-sm gap-1.5 self-start rounded-xl font-bold">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to all articles
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-base-content/50">Share this article:</span>
                <CopyTextButton value={shareUrl} label="Copy link" className="rounded-xl" />
              </div>
            </div>

            <div className="surface-soft mt-8 flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-secondary font-display text-lg font-extrabold text-primary-content">
                {getInitials(post.author_name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-display text-lg font-extrabold">
                  {post.author_name}
                  <span className="chip border-primary/30 bg-primary/10 text-[10px] uppercase tracking-wider text-primary">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Admin team
                  </span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-base-content/62">
                  Writing and reviewing Hytale news, patch breakdowns and community guides for The
                  Hytale Server List. Only administrators can author articles on this site.
                </p>
              </div>
              <Link href="/servers" className="btn btn-primary btn-sm shrink-0 rounded-xl font-bold">
                Browse servers
              </Link>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-base-content/10 bg-base-200/35 section-pad !pt-12">
          <div className="section-shell">
            <SectionHeading
              eyebrow="Keep reading"
              title="More from the journal"
              href="/blog"
              linkLabel="All articles"
            />
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((item) => (
                <PostCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
