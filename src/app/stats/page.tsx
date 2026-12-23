import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Clock,
  Earth,
  Globe2,
  MessageSquare,
  Server,
  Star,
  Users,
  Vote,
} from "lucide-react";
import { ServerMiniCard } from "@/components/server-cards";
import { Flag, PageHero, SectionHeading } from "@/components/ui";
import { getDirectoryStats } from "@/lib/data";
import { tagLabel } from "@/lib/constants";
import { formatCompact, formatDate, formatNumber, percentage } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hytale Network Statistics",
  description:
    "Server counts, status, listed players online, votes, reviews, versions, countries, tags, and leaderboards for Hytale servers in The Hytale Server List, based on site-maintained listing snapshots.",
};

export default async function StatsPage() {
  const stats = await getDirectoryStats();
  const totalPlayers = stats.playersOnline;
  const hasServers = stats.totalServers > 0;
  const hasReviews = stats.ratingCount > 0;
  const maxCountries = Math.max(1, ...stats.countries.map((country) => country.count));
  const maxVersions = Math.max(1, ...stats.versions.map((version) => version.count));
  const lastUpdatedLabel = stats.lastUpdatedAt
    ? formatDate(stats.lastUpdatedAt, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
        timeZoneName: "short",
      })
    : null;

  const statCards = [
    {
      icon: Server,
      label: "Servers listed",
      value: formatNumber(stats.totalServers),
      hint: `${formatNumber(stats.online)} online · ${formatNumber(stats.offline)} offline`,
    },
    {
      icon: Users,
      label: "Listed players online",
      value: formatNumber(totalPlayers),
      hint:
        stats.maxPlayers > 0
          ? `${percentage(totalPlayers, stats.maxPlayers)}% of ${formatCompact(stats.maxPlayers)} reported slots`
          : "No player capacity reported yet",
    },
    {
      icon: Vote,
      label: "Votes this month",
      value: formatNumber(stats.monthlyVotes),
      hint: `Resets on the 1st (UTC) · ${formatNumber(stats.totalVotes)} all-time votes`,
    },
    {
      icon: MessageSquare,
      label: "Player reviews",
      value: formatNumber(stats.ratingCount),
      hint: hasReviews ? "From signed-in player accounts" : "No reviews yet",
    },
    {
      icon: Globe2,
      label: "Countries & regions",
      value: formatNumber(stats.countries.length),
      hint: "Where listed servers are based",
    },
    {
      icon: Star,
      label: "Average rating",
      value: hasReviews ? stats.averageRating.toFixed(2) : "—",
      hint: hasReviews ? `Across ${formatNumber(stats.ratingCount)} player reviews` : "No reviews yet",
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Directory insights"
        title="Network Statistics"
        description="These statistics show activity across servers listed in our directory. Version, status, player counts, maximum players and uptime are maintained by the site — currently set by the site team as listing snapshots, not live server queries or pings; automated server querying is planned for later."
        crumbs={[{ label: "Home", href: "/" }, { label: "Statistics" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{formatNumber(totalPlayers)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">Listed players online</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-9">
        <div className="section-shell">
          <div className="surface-soft mb-4 flex flex-col gap-1 rounded-2xl px-4 py-3 text-xs leading-relaxed text-base-content/60 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <span className="inline-flex items-center gap-2 font-bold text-base-content/75">
              <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              Last listing update:{" "}
              {stats.lastUpdatedAt && lastUpdatedLabel ? (
                <time dateTime={stats.lastUpdatedAt}>{lastUpdatedLabel}</time>
              ) : (
                "No listings yet"
              )}
            </span>
            <span>Most recent time a listing&apos;s details were saved by its owner or a site admin.</span>
          </div>

          {!hasServers && (
            <div className="surface mb-4 rounded-2xl p-4 text-sm leading-relaxed text-base-content/65">
              No servers are listed yet, so all totals are zero. Breakdowns and leaderboards will fill
              in once the first listings are published.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {statCards.map((card) => (
              <div key={card.label} className="surface rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-base-content/50">{card.label}</p>
                  <card.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold leading-none">{card.value}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-base-content/50">{card.hint}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Status */}
            <section className="surface rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow mb-0.5">Server status</p>
                  <h2 className="font-display text-xl font-extrabold">Online vs offline</h2>
                </div>
                <BarChart3 className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div className="flex h-4 overflow-hidden rounded-full bg-base-content/8">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${percentage(stats.online, stats.totalServers)}%` }} />
                <div className="bg-base-content/20" style={{ width: `${percentage(stats.offline, stats.totalServers)}%` }} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="surface-soft rounded-2xl p-4">
                  <p className="flex items-center gap-2 text-xs font-bold text-emerald-500">
                    <span className="live-dot" /> Online
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold">{stats.online}</p>
                  <p className="text-[11px] text-base-content/50">
                    {hasServers ? `${percentage(stats.online, stats.totalServers)}% of listed servers` : "No servers listed"}
                  </p>
                </div>
                <div className="surface-soft rounded-2xl p-4">
                  <p className="flex items-center gap-2 text-xs font-bold text-base-content/55">
                    <span className="h-2 w-2 rounded-full bg-base-content/35" /> Offline
                  </p>
                  <p className="mt-1 font-display text-2xl font-extrabold">{stats.offline}</p>
                  <p className="text-[11px] text-base-content/50">
                    {hasServers ? `${percentage(stats.offline, stats.totalServers)}% of listed servers` : "No servers listed"}
                  </p>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span className="text-base-content/60">Reported slots in use</span>
                  <span>{formatNumber(totalPlayers)} / {formatNumber(stats.maxPlayers)} slots</span>
                </div>
                <progress className="progress progress-primary w-full" value={percentage(totalPlayers, stats.maxPlayers)} max={100} />
              </div>
            </section>

            {/* Versions */}
            <section className="surface rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow mb-0.5">Client compatibility</p>
                  <h2 className="font-display text-xl font-extrabold">Servers by Hytale version</h2>
                </div>
                <Link href="/versions" className="btn btn-ghost btn-xs rounded-lg font-bold text-primary">
                  All versions →
                </Link>
              </div>
              <div className="space-y-3">
                {stats.versions.map((version) => (
                  <Link key={version.version} href={`/servers?version=${encodeURIComponent(version.version)}`} className="block rounded-xl p-1 transition hover:bg-base-content/4">
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="font-extrabold">Hytale {version.version}</span>
                      <span className="text-base-content/55">
                        {version.count} {version.count === 1 ? "server" : "servers"} · {formatNumber(version.players)} online
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-base-content/8">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-[var(--brand-teal)]"
                        style={{ width: `${Math.max(5, Math.round((version.count / maxVersions) * 100))}%` }}
                      />
                    </div>
                  </Link>
                ))}
                {stats.versions.length === 0 && <p className="text-sm text-base-content/55">No server versions to show yet.</p>}
              </div>
            </section>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            {/* Countries */}
            <section className="surface rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow mb-0.5">Locations</p>
                  <h2 className="font-display text-xl font-extrabold">Top countries</h2>
                </div>
                <Earth className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <div className="space-y-2.5">
                {stats.countries.slice(0, 10).map((country) => (
                  <div key={country.code} className="flex items-center gap-3">
                    <span className="flex w-36 shrink-0 items-center gap-2 truncate text-xs font-bold sm:w-44">
                      <Flag code={country.code} /> <span className="truncate">{country.name}</span>
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-base-content/8">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--brand-gold)] to-[var(--brand-teal)]"
                        style={{ width: `${Math.max(6, Math.round((country.count / maxCountries) * 100))}%` }}
                      />
                    </div>
                    <span className="w-20 shrink-0 text-right text-[11px] font-semibold text-base-content/55">
                      {country.count} · {formatCompact(country.players)} online
                    </span>
                  </div>
                ))}
                {stats.countries.length === 0 && (
                  <p className="text-sm text-base-content/55">No locations to show yet.</p>
                )}
              </div>
              <Link href="/countries" className="btn btn-outline btn-sm mt-4 rounded-xl font-bold">
                Browse by country
              </Link>
            </section>

            {/* Tags */}
            <section className="surface rounded-3xl p-6">
              <div className="mb-4">
                <p className="eyebrow mb-0.5">Tags</p>
                <h2 className="font-display text-xl font-extrabold">Most popular tags</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {stats.tags.slice(0, 22).map((entry) => (
                  <Link key={entry.tag} href={`/servers?tags=${encodeURIComponent(entry.tag)}`} className="chip !px-3 !py-1.5 !text-xs">
                    {tagLabel(entry.tag)}
                    <span className="ml-0.5 rounded-full bg-base-content/10 px-1.5 py-0.5 text-[10px] font-extrabold">{entry.count}</span>
                  </Link>
                ))}
                {stats.tags.length === 0 && (
                  <p className="text-sm text-base-content/55">No tags have been added to listed servers yet.</p>
                )}
              </div>
              <div className="divider-glow my-5" />
              <p className="text-xs leading-relaxed text-base-content/55">
                Servers can have more than one tag, so counts overlap. Tags are used for the directory
                filters, gamemode pages, and similar-server suggestions.
              </p>
              <Link href="/tags" className="btn btn-outline btn-sm mt-4 rounded-xl font-bold">
                Explore all tags
              </Link>
            </section>
          </div>

          <div className="mt-14">
            <SectionHeading
              eyebrow="Leaderboards"
              title="Top servers"
              description="The most voted servers this month and the servers with the most listed players online, based on site-maintained listing snapshots rather than live server pings."
              align="center"
            />
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="surface rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow mb-0.5">Monthly votes</p>
                    <h3 className="font-display text-xl font-extrabold">Most voted servers</h3>
                  </div>
                  <Link href="/servers" className="btn btn-ghost btn-xs rounded-lg font-bold text-primary">
                    Full ranking →
                  </Link>
                </div>
                {stats.topByVotes.length === 0 ? (
                  <p className="text-sm text-base-content/55">No listed servers to rank yet.</p>
                ) : (
                  <div className="space-y-2">
                    {stats.topByVotes.map((server, index) => (
                      <ServerMiniCard key={server.id} server={server} rank={index + 1} metric="votes" />
                    ))}
                  </div>
                )}
              </div>
              <div className="surface rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow mb-0.5">Listed players online</p>
                    <h3 className="font-display text-xl font-extrabold">Most played servers</h3>
                  </div>
                  <Link href="/servers?sort=players" className="btn btn-ghost btn-xs rounded-lg font-bold text-primary">
                    Full ranking →
                  </Link>
                </div>
                {stats.topByPlayers.length === 0 ? (
                  <p className="text-sm text-base-content/55">No listed servers to rank yet.</p>
                ) : (
                  <div className="space-y-2">
                    {stats.topByPlayers.map((server, index) => (
                      <ServerMiniCard key={server.id} server={server} rank={index + 1} metric="players" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
