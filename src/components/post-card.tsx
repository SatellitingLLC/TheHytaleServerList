import Link from "next/link";
import { ArrowRight, Clock, ShieldCheck } from "lucide-react";
import type { PostRow } from "@/lib/types";
import { cn, formatDate, postPath } from "@/lib/utils";

export function PostCard({ post, className, featured = false }: { post: PostRow; className?: string; featured?: boolean }) {
  const href = postPath(post);
  return (
    <article className={cn("surface card-lift group flex flex-col overflow-hidden rounded-3xl", className)}>
      <Link
        href={href}
        className={cn("relative block overflow-hidden bg-base-300", featured ? "aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[22rem]" : "aspect-[16/9]")}
        aria-label={post.title}
      >
        {post.cover_url ? (
          <img
            src={post.cover_url}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="banner-fallback grid h-full w-full place-items-center">
            <span className="relative z-10 px-6 text-center font-display text-2xl font-extrabold text-white">{post.title}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        <span className="chip chip-glass absolute left-3 top-3">{post.category}</span>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-base-content/50">
          <span suppressHydrationWarning>{formatDate(post.published_at)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" /> {post.read_minutes} min read
          </span>
        </div>
        <Link href={href} className="mt-2 block">
          <h3
            className={cn(
              "font-display font-extrabold leading-snug tracking-tight transition-colors group-hover:text-primary",
              featured ? "text-2xl sm:text-3xl" : "clamp-3 text-xl",
            )}
          >
            {post.title}
          </h3>
        </Link>
        <p className={cn("mt-2.5 text-sm leading-relaxed text-base-content/65", featured ? "clamp-3" : "clamp-3")}>{post.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex min-w-0 items-center gap-2 text-xs font-semibold text-base-content/55">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/12 text-primary">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="truncate">{post.author_name}</span>
          </span>
          <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-primary">
            Read article <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
