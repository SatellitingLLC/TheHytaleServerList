import Link from "next/link";
import { ArrowRight, Star, Users, Vote } from "lucide-react";
import { CopyAddressField } from "@/components/copy-address-button";
import { Flag, RatingStars, ServerBanner, ServerIcon, StatusBadge } from "@/components/ui";
import { tagLabel } from "@/lib/constants";
import type { ServerLite, ServerPublic } from "@/lib/types";
import { cn, formatCompact, formatNumber, medalClass, timeAgo } from "@/lib/utils";

type MiniServer = Pick<
  ServerLite,
  | "slug"
  | "name"
  | "icon_url"
  | "country_code"
  | "country_name"
  | "version"
  | "tagline"
  | "rating_average"
  | "rating_count"
  | "players_online"
  | "max_players"
  | "monthly_votes"
  | "status"
>;

export function ServerRankCard({
  server,
  rank,
  className,
}: {
  server: ServerPublic;
  rank: number;
  className?: string;
}) {
  const shownTags = server.tags.slice(0, 4);
  const extraTags = server.tags.length - shownTags.length;

  return (
    <article className={cn("@container surface card-lift group relative overflow-hidden rounded-3xl", className)}>
      <div className="grid gap-x-5 gap-y-4 p-4 sm:p-5 @min-[800px]:grid-cols-[minmax(17rem,1.2fr)_minmax(0,1.42fr)_minmax(10rem,0.78fr)] @min-[800px]:items-center @min-[800px]:gap-x-6">
        {/* Identity + copyable address */}
        <div className="flex min-w-0 flex-col gap-2.5 @min-[800px]:col-start-1 @min-[800px]:row-start-1">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <Link href={`/server/${server.slug}`} className="block" tabIndex={-1} aria-hidden="true">
                <ServerIcon server={server} size={56} className="rounded-2xl" />
              </Link>
              <span
                className={cn(
                  "rank-medal absolute -left-2 -top-2 !h-7 !w-7 !rounded-lg !text-[11px] shadow-lg",
                  medalClass(rank),
                )}
              >
                {rank}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Link href={`/server/${server.slug}`} className="min-w-0">
                  <h3 className="font-display text-lg font-extrabold leading-tight tracking-tight transition-colors group-hover:text-primary sm:text-xl">
                    {server.name}
                  </h3>
                </Link>
                <StatusBadge status={server.status} />
              </div>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] font-semibold text-base-content/55">
                <Flag code={server.country_code} /> {server.country_name} · Hytale {server.version}
              </p>
            </div>
          </div>

          <CopyAddressField server={server} />
        </div>

        {/* Centered horizontal banner strip */}
        <Link
          href={`/server/${server.slug}`}
          aria-label={`View ${server.name}`}
          className="mx-auto block w-full max-w-[468px] overflow-hidden rounded-lg ring-1 ring-base-content/10 @min-[800px]:col-start-2 @min-[800px]:row-start-1"
        >
          <ServerBanner
            server={server}
            className="aspect-[468/110] w-full"
            imgClassName="object-[50%_42%] group-hover:scale-100"
          />
        </Link>

        {/* Stats */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-base-content/8 pt-3 text-xs text-base-content/60 @min-[800px]:col-start-3 @min-[800px]:row-start-1 @min-[800px]:flex-col @min-[800px]:items-stretch @min-[800px]:gap-0 @min-[800px]:divide-y @min-[800px]:divide-base-content/8 @min-[800px]:border-t-0 @min-[800px]:pt-0">
          <span className="inline-flex items-center gap-1.5 @min-[800px]:py-2 @min-[800px]:first:pt-0 @min-[800px]:last:pb-0">
            <Users className="h-3.5 w-3.5 shrink-0 text-base-content/45" aria-hidden="true" />
            <span>
              <b className="text-base-content/85">
                {formatNumber(server.players_online)}/{formatCompact(server.max_players)}
              </b>{" "}
              online
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 @min-[800px]:py-2 @min-[800px]:first:pt-0 @min-[800px]:last:pb-0">
            <Star className="h-3.5 w-3.5 shrink-0 text-[var(--brand-gold)]" aria-hidden="true" />
            <span>
              <b className="text-base-content/85">{Number(server.rating_average).toFixed(1)}</b> (
              {formatNumber(server.rating_count)})
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 @min-[800px]:py-2 @min-[800px]:first:pt-0 @min-[800px]:last:pb-0">
            <Vote className="h-3.5 w-3.5 shrink-0 text-base-content/45" aria-hidden="true" />
            <span>
              <b className="text-base-content/85">{formatNumber(server.monthly_votes)}</b> votes this month
            </span>
          </span>
        </div>

        {/* Tagline, tags & actions */}
        <div className="flex flex-col gap-3 border-t border-base-content/8 pt-3.5 @min-[800px]:col-span-3 @min-[800px]:row-start-2 @min-[800px]:flex-row @min-[800px]:items-center @min-[800px]:justify-between @min-[800px]:gap-6">
          <div className="min-w-0 flex-1">
            <p className="clamp-2 text-sm leading-relaxed text-base-content/65">{server.tagline}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {shownTags.map((tag) => (
                <Link key={tag} href={`/tag/${tag}`} className="chip">
                  {tagLabel(tag)}
                </Link>
              ))}
              {extraTags > 0 && <span className="chip">+{extraTags}</span>}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Link href={`/server/${server.slug}/vote`} className="btn btn-primary btn-sm gap-1.5 rounded-xl font-bold">
              <Vote className="h-4 w-4" aria-hidden="true" /> Vote
            </Link>
            <Link
              href={`/server/${server.slug}`}
              className="btn btn-ghost btn-sm gap-1 rounded-xl font-bold text-base-content/70 hover:text-base-content"
            >
              Details <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ServerMiniCard({
  server,
  rank,
  metric = "votes",
  showTagline = false,
  className,
}: {
  server: MiniServer;
  rank?: number;
  metric?: "rating" | "players" | "votes";
  showTagline?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={`/server/${server.slug}`}
      className={cn("surface card-lift group flex items-center gap-3 rounded-2xl p-3", className)}
    >
      {typeof rank === "number" && (
        <span className={cn("rank-medal !h-8 !w-8 !rounded-xl !text-xs", medalClass(rank))}>{rank}</span>
      )}
      <ServerIcon server={server} size={showTagline ? 58 : 50} className="rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-[0.98rem] font-bold leading-tight transition-colors group-hover:text-primary">
          {server.name}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-base-content/55">
          <Flag code={server.country_code} /> {server.country_name} · v{server.version}
        </p>
        {showTagline && (
          <p className="clamp-2 mt-1.5 text-xs leading-relaxed text-base-content/60">{server.tagline}</p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-base-content/65">
          {metric === "rating" && (
            <span className="inline-flex items-center gap-1.5">
              <RatingStars value={Number(server.rating_average)} size={12} />
              <b className="text-base-content/85">{Number(server.rating_average).toFixed(1)}</b>
              <span className="text-base-content/45">({formatNumber(server.rating_count)})</span>
            </span>
          )}
          {metric === "players" && (
            <span className="inline-flex items-center gap-1">
              <Users className="h-3 w-3" aria-hidden="true" />
              <b className="text-base-content/85">
                {formatNumber(server.players_online)}/{formatCompact(server.max_players)}
              </b>{" "}
              players
            </span>
          )}
          {metric === "votes" && (
            <span className="inline-flex items-center gap-1">
              <Vote className="h-3 w-3" aria-hidden="true" />
              <b className="text-base-content/85">{formatNumber(server.monthly_votes)}</b> votes
            </span>
          )}
          <span className={cn("inline-flex items-center gap-1", server.status === "online" ? "text-emerald-500" : "text-base-content/45")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", server.status === "online" ? "bg-emerald-500" : "bg-current")} />
            {server.status === "online" ? "Online" : "Offline"}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function BlogMeta({
  category,
  date,
  readMinutes,
}: {
  category: string;
  date: string;
  readMinutes?: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-base-content/55">
      <span className="chip border-primary/30 bg-primary/10 text-primary">{category}</span>
      <span>{date}</span>
      {typeof readMinutes === "number" && (
        <>
          <span className="opacity-40">•</span>
          <span>{readMinutes} min read</span>
        </>
      )}
    </div>
  );
}

export function UpdatedLabel({ date }: { date: string }) {
  return <span className="text-[11px] text-base-content/45">Updated {timeAgo(date)}</span>;
}
