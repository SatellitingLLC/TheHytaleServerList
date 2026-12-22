import Link from "next/link";
import { ArrowRight, Star, Users, Vote } from "lucide-react";
import { CopyAddressButton } from "@/components/copy-address-button";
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
    <article className={cn("surface card-lift group relative overflow-hidden rounded-3xl", className)}>
      <div className="flex flex-col sm:flex-row">
        <Link
          href={`/server/${server.slug}`}
          className="relative block h-40 shrink-0 overflow-hidden sm:h-auto sm:min-h-[13.5rem] sm:w-52 lg:w-60"
          aria-label={`View ${server.name}`}
        >
          <ServerBanner server={server} className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-black/15" />
          <span className={cn("rank-medal absolute left-3 top-3 z-10", medalClass(rank))}>{rank}</span>
          <span className="absolute right-3 top-3 z-10">
            <StatusBadge status={server.status} glass />
          </span>
          <span className="absolute bottom-2.5 left-3 z-10 flex items-center gap-1.5 text-[11px] font-bold text-white/95 drop-shadow">
            <Flag code={server.country_code} /> {server.country_name} · v{server.version}
          </span>
        </Link>

        <div className="flex min-w-0 flex-1 flex-col p-4 pt-0 sm:p-5">
          <div className="-mt-9 flex items-start justify-between gap-3 sm:mt-0">
            <Link href={`/server/${server.slug}`} className="relative z-10 shrink-0" tabIndex={-1}>
              <ServerIcon
                server={server}
                size={64}
                className="rounded-2xl ring-4 ring-base-100 transition-transform duration-300 group-hover:-translate-y-0.5"
              />
            </Link>
            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-2 sm:pt-0">
              {server.sponsored && <span className="badge badge-secondary badge-sm font-bold">Sponsored</span>}
              {server.featured && (
                <span className="chip border-[var(--brand-gold)]/45 text-[var(--brand-gold)]">
                  <Star className="h-3 w-3" fill="currentColor" aria-hidden="true" /> Featured
                </span>
              )}
            </div>
          </div>

          <div className="mt-2.5">
            <Link href={`/server/${server.slug}`} className="inline-block">
              <h3 className="font-display text-xl font-extrabold leading-tight tracking-tight transition-colors group-hover:text-primary sm:text-[1.35rem]">
                {server.name}
              </h3>
            </Link>
            <p className="clamp-2 mt-1.5 text-sm leading-relaxed text-base-content/65">{server.tagline}</p>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {shownTags.map((tag) => (
              <Link key={tag} href={`/tag/${tag}`} className="chip">
                {tagLabel(tag)}
              </Link>
            ))}
            {extraTags > 0 && <span className="chip">+{extraTags}</span>}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-base-content/8 pt-3 text-xs text-base-content/60">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                <b className="text-base-content/85">
                  {formatNumber(server.players_online)}/{formatCompact(server.max_players)}
                </b>{" "}
                online
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" />
              <span>
                <b className="text-base-content/85">{Number(server.rating_average).toFixed(1)}</b> (
                {formatNumber(server.rating_count)})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Vote className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                <b className="text-base-content/85">{formatNumber(server.monthly_votes)}</b> votes this month
              </span>
            </span>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <CopyAddressButton server={server} variant="outline" size="sm" />
            <Link href={`/server/${server.slug}/vote`} className="btn btn-primary btn-sm gap-1.5 rounded-xl font-bold">
              <Vote className="h-4 w-4" aria-hidden="true" /> Vote
            </Link>
            <Link
              href={`/server/${server.slug}`}
              className="btn btn-ghost btn-sm ml-auto gap-1 rounded-xl font-bold text-base-content/70 hover:text-base-content"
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
