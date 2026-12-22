import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Compass,
  Download,
  Flame,
  Gamepad2,
  Globe2,
  Heart,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Users,
  Vote,
  Zap,
} from "lucide-react";
import { CopyAddressButton } from "@/components/copy-address-button";
import { LogoMark } from "@/components/logo";
import { PostCard } from "@/components/post-card";
import { ServerMiniCard, ServerRankCard } from "@/components/server-cards";
import { TagIcon } from "@/components/tag-icon";
import {
  Flag,
  RatingStars,
  SectionHeading,
  ServerBanner,
  ServerIcon,
  StatusBadge,
} from "@/components/ui";
import {
  getDirectoryStats,
  getFeaturedServers,
  getMostPlayedServers,
  getPosts,
  getServers,
  getTopRatedServers,
} from "@/lib/data";
import { GAMEMODES, SITE_DESCRIPTION, SITE_NAME, tagLabel } from "@/lib/constants";
import { countryToSlug, formatCompact, formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — Find the best Hytale servers` },
  description: SITE_DESCRIPTION,
};

const FAQS = [
  {
    q: "What is a Hytale server list and how does it work?",
    a: "A Hytale server list is a directory that helps players discover, compare and join multiplayer communities. The Hytale Server List collects worlds from around the globe and ranks them by player votes, activity and community feedback. Browse by gamemode, country, version or tag, then copy a server's IP and connect from Hytale.",
  },
  {
    q: "How are servers ranked?",
    a: "The default ranking is driven by player votes cast during the current calendar month — not by paid placement. Votes reset at the beginning of each month so new and growing communities can compete for the top spots. Sponsored placements are clearly labelled and never change the organic ranking.",
  },
  {
    q: "How often can I vote for a server?",
    a: "You can vote once every 24 hours per server. You only need to enter your Hytale username — no account is required. Many servers use our HTTP vote-rewards (pull/claim) API with a small poller or bridge to reward verified votes with in-game items, currency or perks.",
  },
  {
    q: "Are Hytale servers free to join?",
    a: "Yes. Every server in the directory is free to join — you only need to own Hytale. Some communities offer optional cosmetics or donation perks, but the best servers keep gameplay fair for everyone.",
  },
  {
    q: "How do I join a Hytale server?",
    a: "Open Hytale, go to the Servers tab, choose Add Server and enter the server name and address from its listing. Pick a server in a region close to you for the smoothest connection, and check the version badge so your game client matches.",
  },
  {
    q: "Can I list my own Hytale server?",
    a: "Absolutely. Our admin team reviews and publishes every listing to keep the directory trustworthy. Send us your server details through the Add Your Server page and we will get back to you. Listing is free.",
  },
  {
    q: "Is The Hytale Server List affiliated with Hytale?",
    a: "No. We are an independent, community-run fan directory. Hytale and associated imagery are copyright of Hypixel Studios. We are not approved by or associated with Hypixel Studios.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Get Hytale",
    text: "Pick up Hytale from the official store and install the launcher. Create your character and jump into Orbis.",
    icon: Download,
    href: "https://hytale.com",
    link: "hytale.com",
    external: true,
  },
  {
    n: "02",
    title: "Pick your world",
    text: "Filter by gamemode, region, version or listed player counts. Read reviews and compare votes to find your fit.",
    icon: Compass,
    href: "/find",
    link: "Use advanced search",
    external: false,
  },
  {
    n: "03",
    title: "Copy IP & join",
    text: "Add the server in Hytale's Servers tab, paste the address and start playing. Vote daily to support the community.",
    icon: Gamepad2,
    href: "/servers",
    link: "Browse servers",
    external: false,
  },
];

const FEATURES = [
  {
    icon: Vote,
    title: "Vote for servers",
    text: "Rankings are powered by players. Cast your vote once every 24 hours to push the communities you love up the monthly list.",
    href: "/servers",
    link: "Vote for a server",
  },
  {
    icon: MessageSquareText,
    title: "Leave honest reviews",
    text: "Share what a world is really like — the community, progression and staff. Real reviews help other players choose well.",
    href: "/servers",
    link: "Read player reviews",
  },
  {
    icon: Zap,
    title: "Reward your voters",
    text: "Server owners can poll our HTTP vote-rewards API and deliver in-game rewards for verified votes (a small poller or bridge is required).",
    href: "/votifier-setup",
    link: "Vote rewards setup guide",
  },
];

export default async function HomePage() {
  const [topResult, stats, topRated, mostPlayed, featured, latestPosts] = await Promise.all([
    getServers({ sort: "votes", perPage: 8 }),
    getDirectoryStats(),
    getTopRatedServers(4),
    getMostPlayedServers(4),
    getFeaturedServers(3),
    getPosts({ perPage: 3 }),
  ]);

  const topServers = topResult.servers;
  const heroTop = topServers[0] ?? null;
  const heroSecond = topServers[1] ?? null;
  const heroRated = topRated[0] ?? null;
  const spotlight = featured[0] ?? null;
  const featuredTags = featured.slice(1, 3);
  const tagCounts = new Map(stats.tags.map((t) => [t.tag, t.count]));
  const popularModes = ["survival", "mmorpg", "pvp", "skyblock", "modded", "anarchy"];
  const topCountries = stats.countries.slice(0, 8);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                             */}
      {/* ---------------------------------------------------------------- */}
      <section className="hero-shell relative">
        <div className="section-shell relative grid items-center gap-10 pb-14 pt-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8 lg:pb-20 lg:pt-16">
          <div className="relative z-10">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="chip border-[var(--brand-gold)]/35 bg-[var(--brand-gold)]/10 text-[var(--brand-gold)]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Update 5 ready
              </span>
              <span className="chip">
                <span className="live-dot" /> {formatNumber(stats.playersOnline)} players online in latest listings
              </span>
            </div>

            <h1 className="font-display text-[2.65rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl xl:text-[4.6rem]">
              Find your world.
              <br />
              Write your <span className="text-gradient">legend.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-base-content/68 sm:text-lg">
              The independent Hytale server directory. Compare communities by real player votes and
              the latest listing snapshots, filter by playstyle, then copy an IP and step into Orbis.
            </p>

            <form
              action="/find"
              method="get"
              className="surface-strong mt-7 flex flex-col gap-2 rounded-2xl p-2 sm:flex-row sm:items-center"
              role="search"
            >
              <label className="flex min-w-0 flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 shrink-0 text-base-content/45" aria-hidden="true" />
                <span className="sr-only">Search servers</span>
                <input
                  type="search"
                  name="q"
                  placeholder="Search servers, worlds or keywords…"
                  className="h-11 w-full min-w-0 bg-transparent text-sm font-semibold outline-none placeholder:text-base-content/40"
                />
              </label>
              <div className="flex items-center gap-2">
                <label className="hidden md:block">
                  <span className="sr-only">Gamemode</span>
                  <select
                    name="tag"
                    defaultValue=""
                    className="select select-bordered h-11 min-h-11 rounded-xl text-sm font-semibold sm:w-36"
                  >
                    <option value="">Any gamemode</option>
                    {GAMEMODES.map((mode) => (
                      <option key={mode.slug} value={mode.slug}>
                        {mode.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="submit" className="btn btn-primary h-11 min-h-11 flex-1 rounded-xl px-5 font-bold sm:flex-none">
                  Find servers <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-base-content/50">Popular:</span>
              {popularModes.map((slug) => (
                <Link key={slug} href={`/gamemode/${slug}`} className="chip">
                  {tagLabel(slug)}
                  {tagCounts.get(slug) ? <span className="opacity-55">{tagCounts.get(slug)}</span> : null}
                </Link>
              ))}
            </div>

            <dl className="mt-8 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 border-t border-base-content/10 pt-6 sm:grid-cols-4">
              {[
                { icon: Globe2, label: "Worlds listed", value: formatNumber(stats.totalServers) },
                { icon: Users, label: "Listed players online", value: formatNumber(stats.playersOnline) },
                { icon: Vote, label: "Votes this month", value: formatCompact(stats.monthlyVotes) },
                { icon: MapPin, label: "Countries", value: formatNumber(stats.countries.length) },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-base-content/50">
                    <item.icon className="h-3.5 w-3.5" aria-hidden="true" /> {item.label}
                  </dt>
                  <dd className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Portal visual */}
          <div className="relative z-0">
            {heroTop ? (
              <div className="portal-stage">
                <div className="portal-glow" aria-hidden="true" />
                <div className="portal-ring portal-ring-outer" aria-hidden="true" />
                <div className="portal-ring portal-ring-mid" aria-hidden="true" />
                <div className="portal-ring portal-ring-inner" aria-hidden="true" />
                <div className="portal-rune" aria-hidden="true">
                  <LogoMark size={126} className="drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]" />
                </div>

                <span className="chip chip-glass absolute left-1/2 top-[2%] z-20 -translate-x-1/2">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" /> Orbis is calling
                </span>

                {/* Live server card */}
                <div className="absolute left-0 top-[15%] z-20 w-[13.5rem] -rotate-2 sm:w-[15.5rem]">
                  <Link
                    href={`/server/${heroTop.slug}`}
                    className="surface-strong float-card animate-float block rounded-2xl bg-base-100/95 p-3.5 transition hover:border-primary/45"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-emerald-500">
                        <span className="live-dot" /> #1 world this month
                      </span>
                      <span className="text-[10px] font-bold text-base-content/45">Rank #1</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2.5">
                      <ServerIcon server={heroTop} size={44} className="rounded-xl" />
                      <div className="min-w-0">
                        <p className="truncate font-display text-base font-extrabold leading-tight">{heroTop.name}</p>
                        <p className="mt-0.5 truncate text-[11px] text-base-content/55">
                          {formatNumber(heroTop.players_online)}/{formatCompact(heroTop.max_players)} playing
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-base-content/5 px-2.5 py-1.5 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 text-primary">
                        <Vote className="h-3.5 w-3.5" aria-hidden="true" /> {formatNumber(heroTop.monthly_votes)} votes
                      </span>
                      <span className="inline-flex items-center gap-1 text-base-content/60">
                        <Star className="h-3 w-3 text-[var(--brand-gold)]" fill="currentColor" aria-hidden="true" />
                        {Number(heroTop.rating_average).toFixed(1)}
                      </span>
                    </div>
                  </Link>
                </div>

                {/* Second server card */}
                {heroSecond && (
                  <div className="absolute bottom-[6%] right-0 z-20 w-[14.5rem] rotate-2 sm:w-[16.5rem]">
                    <Link
                      href={`/server/${heroSecond.slug}`}
                      className="surface-strong float-card animate-float-delayed block overflow-hidden rounded-2xl bg-base-100/95 transition hover:border-primary/45"
                    >
                      <div className="relative h-20">
                        <ServerBanner server={heroSecond} className="absolute inset-0 h-full w-full" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <span className="absolute left-2.5 top-2.5 chip chip-glass">#2 this month</span>
                      </div>
                      <div className="flex items-center gap-2.5 p-3">
                        <ServerIcon server={heroSecond} size={40} className="-mt-7 rounded-xl ring-2 ring-base-100" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-extrabold">{heroSecond.name}</p>
                          <p className="truncate text-[11px] text-base-content/55">
                            {formatNumber(heroSecond.monthly_votes)} votes · {tagLabel(heroSecond.tags[0] ?? "survival")}
                          </p>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      </div>
                    </Link>
                  </div>
                )}

                {/* Top rated floating chip */}
                {heroRated && (
                  <Link
                    href={`/server/${heroRated.slug}`}
                    className="surface-strong float-card absolute bottom-[8%] left-[2%] z-20 hidden items-center gap-2.5 rounded-2xl bg-base-100/95 px-3 py-2.5 transition hover:border-primary/45 sm:flex"
                  >
                    <ServerIcon server={heroRated} size={34} rounded="rounded-lg" />
                    <span>
                      <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/45">
                        Top rated
                      </span>
                      <span className="flex items-center gap-1.5 text-xs font-bold">
                        {heroRated.name}
                        <RatingStars value={Number(heroRated.rating_average)} size={11} />
                      </span>
                    </span>
                  </Link>
                )}

                <div className="absolute right-[4%] top-[9%] z-20 hidden rotate-3 rounded-2xl border border-white/15 bg-[#071326]/80 px-3 py-2 text-[11px] font-bold text-white shadow-xl backdrop-blur sm:block">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" /> Admin-curated listings
                  </span>
                </div>
              </div>
            ) : (
              <div className="surface rounded-3xl p-8 text-center">
                <LogoMark size={90} className="mx-auto" />
                <h2 className="mt-4 font-display text-2xl font-bold">The portal is warming up</h2>
                <p className="mt-2 text-sm text-base-content/60">Servers will appear here as soon as they are published.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Featured spotlight                                               */}
      {/* ---------------------------------------------------------------- */}
      {spotlight && (
        <section className="section-shell -mt-2 pt-6">
          <div className="surface-strong relative overflow-hidden rounded-[1.75rem]">
            <div className="grid lg:grid-cols-[1.08fr_0.92fr]">
              <Link href={`/server/${spotlight.slug}`} className="group relative block min-h-[15rem] overflow-hidden lg:min-h-[21rem]">
                <ServerBanner server={spotlight} className="absolute inset-0 h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-base-100/10 lg:bg-gradient-to-r lg:from-transparent lg:to-base-100/20" />
                <span className="chip chip-glass absolute left-4 top-4">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" /> Editor&apos;s spotlight
                </span>
                {spotlight.sponsored && <span className="badge badge-secondary absolute bottom-4 left-4 font-bold">Sponsored</span>}
              </Link>

              <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-9">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="eyebrow">Featured world</span>
                  <StatusBadge status={spotlight.status} />
                </div>
                <div className="mt-4 flex items-center gap-3.5">
                  <ServerIcon server={spotlight} size={68} className="rounded-2xl" />
                  <div className="min-w-0">
                    <Link href={`/server/${spotlight.slug}`}>
                      <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight transition-colors hover:text-primary sm:text-3xl">
                        {spotlight.name}
                      </h2>
                    </Link>
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-base-content/55">
                      <Flag code={spotlight.country_code} /> {spotlight.country_name} · Hytale {spotlight.version}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-base-content/70 sm:text-[0.95rem]">{spotlight.tagline}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {spotlight.tags.slice(0, 6).map((tag) => (
                    <Link key={tag} href={`/tag/${tag}`} className="chip">
                      {tagLabel(tag)}
                    </Link>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-base-content/60">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <b className="text-base-content/85">
                      {formatNumber(spotlight.players_online)}/{formatCompact(spotlight.max_players)}
                    </b>{" "}
                    online
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" />
                    <b className="text-base-content/85">{Number(spotlight.rating_average).toFixed(1)}</b> ({formatNumber(spotlight.rating_count)} reviews)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Vote className="h-3.5 w-3.5" aria-hidden="true" />
                    <b className="text-base-content/85">{formatNumber(spotlight.monthly_votes)}</b> votes this month
                  </span>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link href={`/server/${spotlight.slug}/vote`} className="btn btn-primary rounded-xl gap-2 font-bold">
                    <Vote className="h-4 w-4" aria-hidden="true" /> Vote for {spotlight.name.split(" ")[0]}
                  </Link>
                  <CopyAddressButton server={spotlight} variant="outline" size="md" className="rounded-xl" />
                  <Link href={`/server/${spotlight.slug}`} className="btn btn-ghost rounded-xl gap-1.5 font-bold">
                    View details <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {featuredTags.length > 0 && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {featuredTags.map((server) => (
                <Link
                  key={server.id}
                  href={`/server/${server.slug}`}
                  className="surface card-lift group flex items-center gap-4 overflow-hidden rounded-2xl p-3 pr-4"
                >
                  <ServerBanner server={server} className="hidden h-20 w-36 shrink-0 rounded-xl sm:block" />
                  <ServerIcon server={server} size={46} className="rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-extrabold transition-colors group-hover:text-primary">{server.name}</p>
                    <p className="clamp-2 mt-0.5 text-xs leading-relaxed text-base-content/60">{server.tagline}</p>
                  </div>
                  <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[var(--brand-gold)]/12 px-2.5 py-1 text-[11px] font-extrabold text-[var(--brand-gold)] md:inline-flex">
                    <Vote className="h-3.5 w-3.5" aria-hidden="true" /> {formatNumber(server.monthly_votes)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* Top servers + sidebar                                            */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-pad">
        <div className="section-shell">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_21.5rem]">
            <div>
              <SectionHeading
                eyebrow="Ranked by real players"
                title="Top Hytale Servers"
                description="The most-voted communities this month. Every vote comes from a player — rankings are never bought."
                href="/servers"
                linkLabel="Browse all servers"
              />

              {topServers.length > 0 ? (
                <div className="space-y-4">
                  {topServers.map((server, index) => (
                    <ServerRankCard key={server.id} server={server} rank={index + 1} />
                  ))}
                </div>
              ) : (
                <div className="surface rounded-3xl p-10 text-center">
                  <h3 className="font-display text-2xl font-bold">No servers published yet</h3>
                  <p className="mt-2 text-sm text-base-content/60">Once the admin team publishes worlds, they will appear here.</p>
                </div>
              )}

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-base-content/10 bg-base-200/40 px-5 py-4">
                <p className="text-sm text-base-content/65">
                  Showing the top <b className="text-base-content">{topServers.length}</b> of{" "}
                  <b className="text-base-content">{formatNumber(stats.totalServers)}</b> listed worlds.
                </p>
                <Link href="/servers" className="btn btn-outline btn-sm rounded-xl font-bold">
                  View all servers <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-28">
              <div className="surface rounded-3xl p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow mb-1">Community favourites</p>
                    <h3 className="font-display text-xl font-extrabold">Top Rated</h3>
                  </div>
                  <span className="icon-tile h-10 w-10 rounded-xl">
                    <Trophy className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="space-y-2">
                  {topRated.map((server, index) => (
                    <ServerMiniCard key={server.id} server={server} rank={index + 1} metric="rating" />
                  ))}
                </div>
                <Link href="/servers?sort=rating" className="btn btn-ghost btn-sm mt-3 w-full rounded-xl font-bold text-primary">
                  See highest rated <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="surface rounded-3xl p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="eyebrow mb-1">Most listed players</p>
                    <h3 className="font-display text-xl font-extrabold">Most Played</h3>
                  </div>
                  <span className="icon-tile h-10 w-10 rounded-xl">
                    <Flame className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <div className="space-y-2">
                  {mostPlayed.map((server, index) => (
                    <ServerMiniCard key={server.id} server={server} rank={index + 1} metric="players" />
                  ))}
                </div>
                <Link href="/servers/players" className="btn btn-ghost btn-sm mt-3 w-full rounded-xl font-bold text-primary">
                  See most played <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="surface relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/18 via-base-100 to-[var(--brand-gold)]/12 p-5">
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-primary/25" />
                <div className="pointer-events-none absolute -right-3 -top-3 h-20 w-20 rounded-full border border-[var(--brand-gold)]/30" />
                <span className="icon-tile mb-3 h-10 w-10 rounded-xl">
                  <Vote className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-extrabold">Your vote shapes the list</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-base-content/65">
                  Help the communities you love climb the monthly rankings. One vote every 24 hours is all it takes.
                </p>
                <Link href="/servers" className="btn btn-primary btn-sm mt-4 w-full rounded-xl font-bold">
                  Find a server to vote for
                </Link>
                <div className="mt-3 flex items-center justify-center gap-4 text-[11px] font-semibold text-base-content/50">
                  <Link href="/servers/random" className="hover:text-primary">Surprise me</Link>
                  <span className="opacity-30">•</span>
                  <Link href="/stats" className="hover:text-primary">Directory statistics</Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Gamemodes                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative border-y border-base-content/10 bg-base-200/35 section-pad">
        <div className="section-shell">
          <SectionHeading
            eyebrow="Find your playstyle"
            title="Explore popular gamemodes"
            description="From relaxed survival to lawless anarchy, every kind of Hytale world lives here. Pick a lane or mix them all."
            href="/gamemode"
            linkLabel="All gamemodes"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {popularModes.map((slug) => {
              const mode = GAMEMODES.find((m) => m.slug === slug)!;
              const count = tagCounts.get(slug) ?? 0;
              return (
                <Link
                  key={slug}
                  href={`/gamemode/${slug}`}
                  className={`surface card-lift group relative overflow-hidden rounded-3xl bg-gradient-to-br ${mode.gradient} p-5`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="icon-tile">
                      <TagIcon name={mode.icon} className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-base-content/10 bg-base-100/60 px-2.5 py-1 text-[11px] font-extrabold">
                      {count} {count === 1 ? "server" : "servers"}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold transition-colors group-hover:text-primary">
                    {mode.name}
                  </h3>
                  <p className="clamp-3 mt-1.5 text-sm leading-relaxed text-base-content/62">{mode.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary">
                    Explore {mode.name} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold text-base-content/50">More ways to play:</span>
            {GAMEMODES.filter((m) => !popularModes.includes(m.slug)).slice(0, 10).map((mode) => (
              <Link key={mode.slug} href={`/gamemode/${mode.slug}`} className="chip">
                {mode.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Countries                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-pad">
        <div className="section-shell">
          <SectionHeading
            eyebrow="Low latency, local vibes"
            title="Find servers by country"
            description="Pick a world hosted near you for smoother connections and a community in your timezone."
            href="/countries"
            linkLabel="All countries"
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {topCountries.map((country) => (
              <Link
                key={country.code}
                href={`/country/${countryToSlug(country.name)}`}
                className="surface card-lift group flex items-center gap-3.5 rounded-2xl p-4"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-base-content/10 bg-base-200/70">
                  <Flag code={country.code} className="h-6 w-8 rounded-md" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-base font-extrabold transition-colors group-hover:text-primary">
                    {country.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-base-content/55">
                    {country.count} {country.count === 1 ? "server" : "servers"} · {formatNumber(country.players)} online
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-base-content/35 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* How to join                                                      */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-shell pb-4">
        <div className="surface-strong relative overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:p-10">
          <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" aria-hidden="true" />
          <div className="relative">
            <SectionHeading
              eyebrow="New to Hytale?"
              title="How to join a Hytale server"
              description="Three steps between you and your first adventure in Orbis."
              align="center"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <div key={step.n} className="relative rounded-3xl border border-base-content/10 bg-base-100/70 p-6">
                  <div className="flex items-center justify-between">
                    <span className="step-number">{step.n}</span>
                    <span className="icon-tile">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">{step.text}</p>
                  {step.external ? (
                    <a
                      href={step.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline"
                    >
                      {step.link} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link href={step.href} className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline">
                      {step.link} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                  {index < STEPS.length - 1 && (
                    <span className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-base-content/10 bg-base-100 text-base-content/40 md:grid">
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Features                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-pad">
        <div className="section-shell">
          <SectionHeading
            eyebrow="More than a directory"
            title="Support the servers you love"
            description="Votes, reviews and rewards keep the Hytale multiplayer scene healthy and growing."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="surface card-lift flex flex-col rounded-3xl p-6">
                <span className="icon-tile mb-4 h-12 w-12 rounded-2xl">
                  <feature.icon className="h-5.5 w-5.5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-xl font-extrabold">{feature.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-base-content/65">{feature.text}</p>
                <Link href={feature.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline">
                  {feature.link} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { icon: BarChart3, label: "Votes counted this month", value: formatNumber(stats.monthlyVotes) },
              { icon: Heart, label: "Player reviews", value: formatNumber(stats.ratingCount) },
              { icon: CheckCircle2, label: "Average community rating", value: `${stats.averageRating.toFixed(2)} / 5` },
            ].map((item) => (
              <div key={item.label} className="surface-soft flex items-center gap-4 rounded-2xl px-5 py-4">
                <span className="icon-tile h-10 w-10 rounded-xl">
                  <item.icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-2xl font-extrabold leading-none">{item.value}</p>
                  <p className="mt-1 text-xs font-semibold text-base-content/55">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Blog                                                             */}
      {/* ---------------------------------------------------------------- */}
      {latestPosts.posts.length > 0 && (
        <section className="border-y border-base-content/10 bg-base-200/35 section-pad">
          <div className="section-shell">
            <SectionHeading
              eyebrow="From the admin desk"
              title="Hytale news & guides"
              description="Patch breakdowns, connection tips and community stories, written by our admin team."
              href="/blog"
              linkLabel="Read the blog"
            />
            <div className="grid gap-5 md:grid-cols-3">
              {latestPosts.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-base-content/15 px-5 py-4">
              <p className="inline-flex items-center gap-2 text-sm text-base-content/65">
                <Sparkles className="h-4 w-4 text-[var(--brand-gold)]" aria-hidden="true" />
                Promoting a community? Grab official banners, icons and wallpapers from our media kit.
              </p>
              <Link href="/media" className="btn btn-outline btn-sm rounded-xl font-bold">
                Open the media kit <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* FAQ                                                              */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-pad">
        <div className="section-shell grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <div className="eyebrow mb-2.5">Good to know</div>
            <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Hytale server FAQ</h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-base-content/65">
              Everything you need to know about the list, voting and joining your first server. Still
              stuck? Our full help centre has you covered.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/help" className="btn btn-primary btn-sm rounded-xl font-bold">
                Visit the help centre
              </Link>
              <Link href="/help/api" className="btn btn-outline btn-sm rounded-xl font-bold">
                API documentation
              </Link>
            </div>
            <div className="surface mt-6 flex items-center gap-3 rounded-2xl p-4">
              <span className="icon-tile shrink-0">
                <Swords className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="text-xs leading-relaxed text-base-content/60">
                PvP or PvE? Survival or Skyblock? Use{" "}
                <Link href="/find" className="font-bold text-primary hover:underline">
                  advanced search
                </Link>{" "}
                to compare every world side by side.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, index) => (
              <details
                key={faq.q}
                className="collapse collapse-plus surface rounded-2xl border border-base-content/10"
                open={index === 0}
              >
                <summary className="collapse-title pr-10 font-display text-[1.05rem] font-bold leading-snug">
                  {faq.q}
                </summary>
                <div className="collapse-content">
                  <p className="text-sm leading-relaxed text-base-content/65">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Final CTA                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-shell pb-4">
        <div className="cta-band rounded-[2rem] px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow mb-3 !text-[var(--brand-gold-soft)]">Run a world worth finding?</p>
              <h2 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
                Put your community on the map.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
                Listings are curated by our admin team to keep the directory trustworthy. Send us your
                world and we will help players find it.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/your-server" className="btn rounded-xl border-0 bg-[var(--brand-gold)] font-bold text-[#2a1a05] hover:bg-[var(--brand-gold-soft)]">
                  List your server <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/servers" className="btn btn-outline rounded-xl border-white/25 font-bold text-white hover:border-white hover:bg-white/10">
                  Explore the list
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-3xl border border-white/12 bg-white/6 p-4 pr-6 backdrop-blur">
              <LogoMark size={62} />
              <div>
                <p className="font-display text-lg font-extrabold text-white">{formatNumber(stats.totalServers)} worlds</p>
                <p className="text-xs text-white/60">and counting — free to browse, free to list.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
