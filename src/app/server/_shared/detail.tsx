import Link from "next/link";
import {
  ArrowRight,
  AtSign,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  MessageCircle,
  Pencil,
  ShieldCheck,
  Star,
  Trophy,
  UserPlus,
  Users,
  Vote,
  Youtube,
} from "lucide-react";
import { CopyAddressField } from "@/components/copy-address-button";
import { CopyTextButton } from "@/components/copy-text-button";
import { FavoriteButton } from "@/components/favorite-button";
import { Markdown } from "@/components/markdown";
import { ReviewForm } from "@/components/review-form";
import { ServerMiniCard } from "@/components/server-cards";
import { SubmitButton } from "@/components/submit-button";
import {
  Breadcrumbs,
  EmptyState,
  Flag,
  KeyValue,
  RatingStars,
  SectionHeading,
  ServerBanner,
  ServerIcon,
  StatusBadge,
} from "@/components/ui";
import { ViewTracker } from "@/components/view-tracker";
import { deleteReviewAction } from "@/app/actions/servers";
import { getSession } from "@/lib/auth";
import {
  getServerRank,
  getServerReviews,
  getServerVoteSummary,
  getSimilarServers,
  getTopVoters,
  getUserFavorite,
} from "@/lib/data";
import { tagLabel } from "@/lib/constants";
import { buildServerFaqs } from "@/lib/server-faq";
import { getSiteUrl } from "@/lib/supabase/env";
import type { ServerPublic } from "@/lib/types";
import {
  formatCompact,
  formatDate,
  formatDateTime,
  formatNumber,
  getInitials,
  serverPath,
  serverVotePath,
  timeAgo,
  youtubeEmbed,
} from "@/lib/utils";

export async function ServerDetailView({ server }: { server: ServerPublic }) {
  const session = await getSession();
  const [reviews, topVoters, similar, voteSummary, rank, favorited] = await Promise.all([
    getServerReviews(server.id),
    getTopVoters(server.id),
    getSimilarServers(server, 4),
    getServerVoteSummary(server.id),
    server.monthly_votes > 0 ? getServerRank(server.monthly_votes) : Promise.resolve(null),
    session ? getUserFavorite(session.user.id, server.id) : Promise.resolve(false),
  ]);

  const existingReview = session ? (reviews.find((review) => review.user_id === session.user.id) ?? null) : null;
  const primaryTag = server.tags[0];
  const embed = youtubeEmbed(server.video_url);
  const canonicalPath = serverPath(server);
  const shareUrl = `${getSiteUrl()}${canonicalPath}`;

  const hasMonthlyVotes = voteSummary.month > 0;
  const ranked = hasMonthlyVotes && typeof rank === "number";
  const rankValue = ranked ? `#${rank}` : "—";
  const rankMeta = ranked ? `Monthly rank #${rank}` : "Unranked this month";

  const hasRatings = server.rating_count > 0 && Number(server.rating_average) > 0;
  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((review) => review.rating === stars).length,
  }));
  const maxBreakdown = Math.max(1, ...breakdown.map((row) => row.count));

  const socials = [
    server.website_url ? { href: server.website_url, label: "Website", icon: Globe } : null,
    server.discord_url ? { href: server.discord_url, label: "Discord", icon: MessageCircle } : null,
    server.youtube_url ? { href: server.youtube_url, label: "YouTube", icon: Youtube } : null,
    server.twitter_url ? { href: server.twitter_url, label: "X / Twitter", icon: AtSign } : null,
  ].filter(Boolean) as { href: string; label: string; icon: typeof Globe }[];

  const faqs = server.faq_enabled ? buildServerFaqs(server) : [];
  const faqJsonLd = faqs.length > 0
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      }
    : null;

  return (
    <>
      <ViewTracker slug={server.slug} />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
        />
      )}

      <section className="hero-shell border-b border-base-content/10">
        <div className="section-shell pb-10 pt-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Servers", href: "/servers" },
              ...(primaryTag ? [{ label: tagLabel(primaryTag), href: `/servers?tags=${encodeURIComponent(primaryTag)}` }] : []),
              { label: server.name },
            ]}
          />

          <div className="surface-strong mt-5 rounded-[2rem] p-5 sm:p-7">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,468px)] lg:items-start lg:gap-8">
              <div className="min-w-0">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <ServerIcon server={server} size={88} className="rounded-2xl" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={server.status} />
                      {server.featured && (
                        <span className="chip border-[var(--brand-gold)]/40 text-[var(--brand-gold-soft)]">
                          <Star className="h-3 w-3" fill="currentColor" aria-hidden="true" /> Featured
                        </span>
                      )}
                      {server.sponsored && <span className="badge badge-secondary badge-sm font-bold">Sponsored</span>}
                      <span className="chip">
                        <Flag code={server.country_code} /> {server.country_name}
                      </span>
                      <span className="chip">Hytale {server.version}</span>
                    </div>

                    <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                      {server.name}
                    </h1>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-base-content/55">
                      <span>{rankMeta}</span>
                      <span className="opacity-40">•</span>
                      <span>{server.country_name}</span>
                      <span className="opacity-40">•</span>
                      <span>Hytale {server.version}</span>
                    </p>

                    <p className="mt-4 max-w-2xl text-[0.98rem] leading-relaxed text-base-content/70">{server.tagline}</p>

                    {server.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {server.tags.map((tag) => (
                          <Link key={tag} href={`/servers?tags=${encodeURIComponent(tag)}`} className="chip">
                            {tagLabel(tag)}
                          </Link>
                        ))}
                      </div>
                    )}

                    {socials.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {socials.map((social) => (
                          <a
                            key={social.label}
                            href={social.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm btn-circle"
                            aria-label={`${server.name} ${social.label}`}
                            title={social.label}
                          >
                            <social.icon className="h-4 w-4" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex w-full flex-col gap-4 lg:items-end">
                <div className="w-full max-w-[468px] overflow-hidden rounded-lg ring-1 ring-base-content/10">
                  <ServerBanner
                    server={server}
                    compact
                    priority
                    className="aspect-[468/60] w-full"
                    imgClassName="object-center"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                  <Link
                    href={serverVotePath(server)}
                    className="btn btn-primary rounded-xl gap-2 font-bold shadow-[0_14px_28px_-14px_var(--color-primary)]"
                  >
                    <Vote className="h-4 w-4" aria-hidden="true" /> Vote for {server.name}
                  </Link>
                  <FavoriteButton
                    server={server}
                    favorited={favorited}
                    count={server.favorite_count}
                    loggedIn={Boolean(session)}
                    className="btn-sm sm:btn-md"
                  />
                  {session?.isAdmin && (
                    <Link
                      href={`/admin/servers/${server.id}`}
                      className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit listing
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-base-content/10 pt-5 lg:grid-cols-4">
              <div className="surface-soft rounded-2xl px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" /> Players online
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold leading-none">
                  {formatNumber(server.players_online)}
                  <span className="text-sm font-semibold text-base-content/45"> / {formatCompact(server.max_players)}</span>
                </p>
              </div>
              <div className="surface-soft rounded-2xl px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> Monthly rank
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold leading-none">
                  {rankValue}
                  {!ranked && <span className="ml-1.5 text-xs font-semibold text-base-content/45">Unranked</span>}
                </p>
              </div>
              <div className="surface-soft rounded-2xl px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" /> Community rating
                </p>
                {hasRatings ? (
                  <p className="mt-1 flex flex-wrap items-center gap-2 font-display text-2xl font-extrabold leading-none">
                    {Number(server.rating_average).toFixed(1)}
                    <RatingStars value={Number(server.rating_average)} size={14} />
                    <span className="text-xs font-semibold text-base-content/45">({formatNumber(server.rating_count)})</span>
                  </p>
                ) : (
                  <p className="mt-1 font-display text-2xl font-extrabold leading-none">
                    — <span className="text-xs font-semibold text-base-content/45">No ratings yet</span>
                  </p>
                )}
              </div>
              <div className="surface-soft rounded-2xl px-4 py-3">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">
                  <Vote className="h-3.5 w-3.5" aria-hidden="true" /> Votes this month
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold leading-none">
                  {formatNumber(voteSummary.month)}
                  <span className="ml-1.5 text-xs font-semibold text-base-content/45">{formatCompact(voteSummary.total)} all-time</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad !pt-8">
        <div className="section-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {/* Main column */}
          <div className="min-w-0 space-y-8">
            {server.description && (
              <div className="surface rounded-3xl p-6 sm:p-8">
                <div className="mb-2">
                  <p className="eyebrow mb-1.5">About this world</p>
                  <h2 className="font-display text-2xl font-extrabold sm:text-3xl">About {server.name}</h2>
                </div>
                <Markdown content={server.description} className="mt-5" />
              </div>
            )}

            {embed && (
              <div className="surface overflow-hidden rounded-3xl p-3 sm:p-4">
                <div className="mb-3 flex items-center justify-between gap-3 px-2 pt-1">
                  <div>
                    <p className="eyebrow mb-1">See it in action</p>
                    <h2 className="font-display text-xl font-extrabold">Server gameplay video</h2>
                  </div>
                  <a href={server.video_url ?? "#"} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-xs rounded-lg font-bold">
                    Open on YouTube
                  </a>
                </div>
                <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                  <iframe
                    src={embed}
                    title={`${server.name} gameplay video`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </div>
            )}

            {/* Reviews */}
            <section id="reviews" className="scroll-mt-28 space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow mb-1.5">Player voices</p>
                  <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                    Reviews &amp; ratings for {server.name}
                  </h2>
                </div>
                <span className="chip">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> Verified community reviews
                </span>
              </div>

              {hasRatings ? (
                <div className="surface grid gap-6 rounded-3xl p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-7">
                  <div className="flex flex-col items-center justify-center rounded-2xl bg-base-200/50 px-7 py-5 text-center sm:min-w-[10.5rem]">
                    <p className="font-display text-5xl font-extrabold leading-none">
                      {Number(server.rating_average).toFixed(1)}
                    </p>
                    <RatingStars value={Number(server.rating_average)} size={18} className="mt-2" />
                    <p className="mt-2 text-xs font-semibold text-base-content/55">
                      {formatNumber(server.rating_count)} {server.rating_count === 1 ? "review" : "reviews"}
                    </p>
                    <p className="mt-1 text-[11px] text-base-content/45">out of 5 stars</p>
                  </div>
                  <div className="space-y-2">
                    <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Rating breakdown</p>
                    {breakdown.map((row) => (
                      <div key={row.stars} className="flex items-center gap-3 text-xs font-semibold">
                        <span className="flex w-9 shrink-0 items-center gap-1 text-base-content/65">
                          {row.stars} <Star className="h-3 w-3 text-[var(--brand-gold)]" fill="currentColor" aria-hidden="true" />
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-base-content/8">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[var(--brand-gold)] to-[var(--brand-teal)]"
                            style={{ width: `${Math.round((row.count / maxBreakdown) * 100)}%` }}
                          />
                        </div>
                        <span className="w-8 shrink-0 text-right text-base-content/55">{row.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="surface flex flex-col items-center gap-4 rounded-3xl px-6 py-7 text-center sm:flex-row sm:text-left">
                  <span className="icon-tile h-12 w-12 shrink-0 rounded-2xl">
                    <Star className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-extrabold">Not rated yet</p>
                    <p className="mt-1 text-sm leading-relaxed text-base-content/60">
                      Be the first to review {server.name} — share what the community, progression and staff are like.
                    </p>
                  </div>
                </div>
              )}

              <ReviewForm
                serverId={server.id}
                serverNumber={server.server_number}
                slug={server.slug}
                serverName={server.name}
                loggedIn={Boolean(session)}
                existingReview={existingReview}
              />

              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => {
                    const mine = session?.user.id === review.user_id;
                    const canDelete = mine || Boolean(session?.isAdmin);
                    return (
                      <article key={review.id} className="surface rounded-2xl p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary/80 to-secondary/80 font-display text-sm font-extrabold text-primary-content">
                              {getInitials(review.author_name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-extrabold">
                                {review.author_name}
                                {mine && <span className="ml-2 chip !py-0.5 text-[10px]">You</span>}
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-base-content/50">
                                <span>{formatDate(review.created_at)}</span>
                                <RatingStars value={review.rating} size={12} />
                                <span className="font-bold text-base-content/65">{review.rating}/5</span>
                              </p>
                            </div>
                          </div>
                          {canDelete && (
                            <form action={deleteReviewAction}>
                              <input type="hidden" name="review_id" value={review.id} />
                              <input type="hidden" name="path" value={canonicalPath} />
                              <SubmitButton className="btn-ghost btn-xs rounded-lg text-error" pendingText="Deleting…">
                                Delete<span className="sr-only"> review{review.title ? ` “${review.title}”` : ""} by {review.author_name}</span>
                              </SubmitButton>
                            </form>
                          )}
                        </div>
                        {review.title && <h3 className="mt-3 font-display text-lg font-bold">{review.title}</h3>}
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-base-content/70">{review.body}</p>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  title="No reviews yet"
                  description={`Be the first player to share what ${server.name} is like.`}
                />
              )}
            </section>

            {/* FAQ */}
            {faqs.length > 0 && (
              <section>
                <SectionHeading
                  eyebrow="Server FAQ"
                  title={`Frequently asked questions about ${server.name}`}
                  className="!mb-5"
                />
                <div className="space-y-3">
                  {faqs.map((faq, index) => (
                    <details key={faq.q} className="collapse collapse-plus surface rounded-2xl" open={index === 0}>
                      <summary className="collapse-title pr-10 text-sm font-bold sm:text-base">{faq.q}</summary>
                      <div className="collapse-content">
                        <p className="text-sm leading-relaxed text-base-content/65">{faq.a}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <div className="surface rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow mb-1">Join the world</p>
                  <h2 className="font-display text-xl font-extrabold">Connect to {server.name}</h2>
                </div>
                <StatusBadge status={server.status} />
              </div>

              <div className="rounded-2xl border border-primary/25 bg-primary/8 p-2.5">
                <p className="px-1.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/45">
                  Server address
                </p>
                <CopyAddressField server={server} />
              </div>
              <p className="mt-2.5 flex items-start gap-1.5 px-1 text-[11px] leading-relaxed text-base-content/50">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Copy the address, then in Hytale open <b>Servers → Add Server</b> and paste it.
                </span>
              </p>

              <dl className="mt-4 divide-y divide-base-content/8 border-t border-base-content/8 pt-1 text-sm">
                <KeyValue label="Players">
                  <span className={server.status === "online" ? "text-emerald-500" : "text-base-content/55"}>
                    {server.status === "online" ? "Online" : "Offline"}
                  </span>{" "}
                  · {formatNumber(server.players_online)} / {formatNumber(server.max_players)}
                </KeyValue>
                <KeyValue label="Version">
                  <Link href={`/servers?version=${encodeURIComponent(server.version)}`} className="text-primary hover:underline">
                    Hytale {server.version}
                  </Link>
                </KeyValue>
                <KeyValue label="Location">
                  <span className="inline-flex items-center gap-1.5">
                    <Flag code={server.country_code} /> {server.country_name}
                  </span>
                </KeyValue>
                <KeyValue label="Uptime">{Number(server.uptime).toFixed(1)}%</KeyValue>
                <KeyValue label="Listing updated">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 opacity-50" aria-hidden="true" /> {timeAgo(server.updated_at)}
                  </span>
                </KeyValue>
                {server.website_url && (
                  <KeyValue label="Website">
                    <a href={server.website_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                      Visit <ArrowRight className="h-3.5 w-3.5 -rotate-45" aria-hidden="true" />
                    </a>
                  </KeyValue>
                )}
                {server.discord_url && (
                  <KeyValue label="Discord">
                    <a href={server.discord_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                      Join server <ArrowRight className="h-3.5 w-3.5 -rotate-45" aria-hidden="true" />
                    </a>
                  </KeyValue>
                )}
                <KeyValue label="Listed since">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 opacity-50" aria-hidden="true" /> {formatDate(server.created_at)}
                  </span>
                </KeyValue>
                <KeyValue label="Last updated">{formatDateTime(server.updated_at)}</KeyValue>
              </dl>

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-base-content/10 pt-4 text-center">
                <div className="rounded-xl bg-base-200/60 px-2 py-2.5">
                  <p className="flex items-center justify-center gap-1 font-display text-lg font-extrabold leading-none">
                    <Eye className="h-4 w-4 text-base-content/45" aria-hidden="true" /> {formatCompact(server.view_count)}
                  </p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-base-content/45">Page views</p>
                </div>
                <div className="rounded-xl bg-base-200/60 px-2 py-2.5">
                  <p className="flex items-center justify-center gap-1 font-display text-lg font-extrabold leading-none">
                    <UserPlus className="h-4 w-4 text-base-content/45" aria-hidden="true" /> {formatCompact(server.join_count)}
                  </p>
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-base-content/45">Address copies</p>
                </div>
              </div>
            </div>

            <div className="surface rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <p className="eyebrow mb-1">This month</p>
                  <h2 className="font-display text-xl font-extrabold">Top voters</h2>
                </div>
                <span className="icon-tile h-9 w-9 rounded-xl">
                  <Vote className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              {topVoters.length > 0 ? (
                <ol className="space-y-2">
                  {topVoters.map((voter, index) => (
                    <li key={voter.name} className="flex items-center gap-3 rounded-xl px-1.5 py-1.5">
                      <span className={`rank-medal !h-8 !w-8 !rounded-xl !text-xs ${index === 0 ? "rank-gold" : index === 1 ? "rank-silver" : index === 2 ? "rank-bronze" : ""}`}>
                        {index + 1}
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/12 text-[11px] font-extrabold text-primary">
                        {getInitials(voter.name)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">{voter.name}</span>
                      <span className="text-xs font-semibold text-base-content/55">{formatNumber(voter.votes)} votes</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="rounded-2xl border border-dashed border-base-content/15 bg-base-200/40 px-4 py-5 text-center">
                  <span className="icon-tile mx-auto mb-2.5 h-9 w-9 rounded-xl">
                    <Vote className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-bold">No votes yet this month</p>
                  <p className="mt-1 text-xs leading-relaxed text-base-content/55">
                    Be the first to support {server.name}!
                  </p>
                </div>
              )}
              <Link href={serverVotePath(server)} className="btn btn-primary btn-sm mt-4 w-full rounded-xl font-bold">
                <Vote className="h-4 w-4" aria-hidden="true" /> Vote now
              </Link>
            </div>

            <div className="surface-soft rounded-3xl p-5 sm:p-6">
              <h2 className="font-display text-lg font-extrabold">Share this world</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-base-content/60">
                Know a friend who would love {server.name}? Send them the listing link.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <CopyTextButton value={shareUrl} label="Copy listing link" className="rounded-xl" />
              </div>
            </div>
          </aside>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="border-t border-base-content/10 bg-base-200/35 section-pad !pt-12">
          <div className="section-shell">
            <SectionHeading
              eyebrow="More like this"
              title={`Servers similar to ${server.name}`}
              description="Other communities sharing tags, playstyles or features with this world."
              href="/servers"
              linkLabel="Browse all servers"
            />
            <div className="grid gap-4 md:grid-cols-2">
              {similar.map((item) => (
                <ServerMiniCard key={item.id} server={item} metric="rating" showTagline className="rounded-3xl p-4" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
