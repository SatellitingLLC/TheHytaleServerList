import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, Gift, Heart, Trophy, Vote, Zap } from "lucide-react";
import { CopyAddressButton } from "@/components/copy-address-button";
import { VoteForm } from "@/components/vote-form";
import { Flag, PageHero, ServerBanner, ServerIcon, StatusBadge } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { getServerBySlug, getServerVoteSummary, getTopVoters } from "@/lib/data";
import { formatCompact, formatNumber, getInitials, serverAddress } from "@/lib/utils";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const server = await getServerBySlug(slug);
  if (!server) return { title: "Server not found" };
  return {
    title: `Vote for ${server.name}`,
    description: `Support ${server.name} on The Hytale Server List. Vote once every 24 hours and help this Hytale community climb the monthly rankings.`,
  };
}

const REASONS = [
  {
    icon: Trophy,
    title: "Push them up the rankings",
    text: "Every vote adds to the server's monthly total and moves it higher in the directory.",
  },
  {
    icon: Heart,
    title: "Help the community grow",
    text: "More visibility means more players, bigger events and a healthier world for everyone.",
  },
  {
    icon: Gift,
    title: "Unlock possible rewards",
    text: "Many servers grant in-game perks for verified votes; owners check and claim votes through our HTTP vote-rewards API.",
  },
];

export default async function VotePage({ params }: { params: Params }) {
  const { slug } = await params;
  const server = await getServerBySlug(slug);
  if (!server) notFound();

  const session = await getSession();
  const [topVoters, voteSummary] = await Promise.all([
    getTopVoters(server.id),
    getServerVoteSummary(server.id),
  ]);

  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Vote for a server"
        title={
          <>
            Vote for <span className="text-gradient">{server.name}</span>
          </>
        }
        description={`Support ${server.name} on The Hytale Server List. Enter your Hytale username below — you can vote once every 24 hours, and every vote counts toward the monthly ranking.`}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Servers", href: "/servers" },
          { label: server.name, href: `/server/${server.slug}` },
          { label: "Vote" },
        ]}
        aside={
          <Link
            href={`/server/${server.slug}`}
            className="surface card-lift group flex w-full items-center gap-3 rounded-2xl p-3 pr-5 lg:w-80"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl">
              <ServerBanner server={server} className="absolute inset-0 h-full w-full" imgClassName="group-hover:scale-100" />
            </div>
            <ServerIcon server={server} size={46} className="-ml-7 rounded-xl ring-2 ring-base-100" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-display text-base font-extrabold transition-colors group-hover:text-primary">
                {server.name}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-base-content/55">
                <Flag code={server.country_code} /> {server.country_name} · v{server.version}
              </span>
              <span className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-base-content/60">
                <StatusBadge status={server.status} />
                {formatNumber(server.monthly_votes)} votes
              </span>
            </span>
          </Link>
        }
      />

      <section className="section-pad !pt-8">
        <div className="section-shell grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="min-w-0 space-y-5">
            <VoteForm
              serverId={server.id}
              slug={server.slug}
              serverName={server.name}
              monthlyVotes={voteSummary.month}
              totalVotes={voteSummary.total}
              loggedIn={Boolean(session)}
            />

            <div className="flex items-center justify-between gap-3">
              <Link href={`/server/${server.slug}`} className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to {server.name}
              </Link>
              <Link href={`/server/${server.slug}#reviews`} className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold">
                Read or write a review
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {REASONS.map((reason) => (
                <div key={reason.title} className="surface-soft rounded-2xl p-5">
                  <span className="icon-tile mb-3 h-10 w-10 rounded-xl">
                    <reason.icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-base font-extrabold">{reason.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-base-content/62">{reason.text}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28">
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
                    <li key={voter.name} className="flex items-center gap-3 rounded-xl px-1 py-1.5">
                      <span
                        className={`rank-medal !h-8 !w-8 !rounded-xl !text-xs ${
                          index === 0 ? "rank-gold" : index === 1 ? "rank-silver" : index === 2 ? "rank-bronze" : ""
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/12 text-[11px] font-extrabold text-primary">
                        {getInitials(voter.name)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold">{voter.name}</span>
                      <span className="text-xs font-semibold text-base-content/55">{formatNumber(voter.votes)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm leading-relaxed text-base-content/60">No votes yet this month — be the first!</p>
              )}
              <p className="mt-4 border-t border-base-content/10 pt-3 text-[11px] text-base-content/45">
                Top voters are calculated from votes cast since the 1st of the month.
              </p>
            </div>

            <div className="surface rounded-3xl p-5 sm:p-6">
              <p className="eyebrow mb-1">Quick connect</p>
              <h2 className="font-display text-xl font-extrabold">Join {server.name}</h2>
              <div className="mt-3 rounded-2xl border border-primary/25 bg-primary/8 p-2.5">
                <code className="block truncate px-1.5 py-1 font-mono text-xs font-bold">{serverAddress(server)}</code>
                <CopyAddressButton server={server} variant="primary" size="sm" className="mt-2 w-full" />
              </div>
              <dl className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-base-content/55">Players online</dt>
                  <dd className="font-bold">{formatNumber(server.players_online)} / {formatCompact(server.max_players)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-base-content/55">Votes this month</dt>
                  <dd className="font-bold">{formatNumber(voteSummary.month)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-base-content/55">All-time votes</dt>
                  <dd className="font-bold">{formatNumber(voteSummary.total)}</dd>
                </div>
              </dl>
            </div>

            <div className="surface-soft rounded-3xl p-5">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-base-content/55">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Voting rules
              </p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-base-content/62">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  One vote per server per player every 24 hours.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Vote totals reset on the 1st of each month; all-time votes are kept.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Abuse of the vote system may result in votes being reset.
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Server owners: automate rewards with the{" "}
                  <Link href="/votifier-setup" className="font-bold text-primary hover:underline">
                    vote-rewards API
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
