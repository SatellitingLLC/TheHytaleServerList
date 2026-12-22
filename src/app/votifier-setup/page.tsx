import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleDollarSign,
  Code2,
  KeyRound,
  LifeBuoy,
  ListChecks,
  Server,
  Settings2,
  Terminal,
  Vote,
  Zap,
} from "lucide-react";
import { PageHero } from "@/components/ui";
import { getSiteUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Votifier & Vote Rewards Setup",
  description:
    "Set up vote rewards for your Hytale server with The Hytale Server List HTTP pull/claim API: get your API key from the admin team, check vote status, grant rewards and mark votes as claimed.",
};

const base = `${getSiteUrl()}/api/v1`;

export default function VotifierSetupPage() {
  return (
    <>
      <PageHero
        eyebrow="Server owner guide"
        title="Votifier & Vote Rewards Setup"
        description="Reward players for supporting your Hytale server with our HTTP pull/claim vote-rewards API. Check if a username voted, deliver the reward, then mark the vote as claimed. This is not the standard Votifier push protocol — existing Votifier listeners need a small poller or bridge."
        crumbs={[{ label: "Home", href: "/" }, { label: "Votifier Setup" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Zap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Easy rewards</p>
              <p className="mt-0.5 text-xs text-base-content/55">Username lookup · 24h window</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-9">
        <div className="section-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0 space-y-6">
            <section className="surface rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">The big picture</p>
              <h2 className="font-display text-2xl font-extrabold">How vote rewards work</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                There are two sides to every vote reward: the player needs a way to vote (your listing page
                on this site), and your server needs a way to learn about the vote and deliver the reward.
                Our API handles the second part with a simple HTTP pull/claim flow that any plugin, script or
                bot can implement.
              </p>
              <div className="mt-5 rounded-2xl border border-warning/35 bg-warning/10 p-4 text-sm leading-relaxed text-base-content/75" role="note">
                <p className="font-extrabold text-base-content">Not a drop-in standard Votifier listener</p>
                <p className="mt-1">
                  This is an HTTP pull/claim API modeled on classic server-list claim workflows. Standard
                  Votifier and Votifier 2 listeners expect a pushed vote packet and cannot connect to it
                  directly. Run a small poller or bridge that calls the check endpoint, grants the reward
                  exactly once, then calls the claim endpoint.
                </p>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-4">
                {[
                  { n: "1", title: "Player votes", text: "They enter their Hytale username on your server's vote page." },
                  { n: "2", title: "API records it", text: "The vote is stored for 24 hours and linked to your server." },
                  { n: "3", title: "You check & reward", text: "Your plugin checks the username and grants the in-game perk." },
                  { n: "4", title: "Mark as claimed", text: "POST the claim so the same vote can't be rewarded twice." },
                ].map((step) => (
                  <div key={step.n} className="surface-soft rounded-2xl p-4">
                    <span className="step-number !text-2xl">{step.n}</span>
                    <h3 className="mt-2 text-sm font-extrabold">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-base-content/60">{step.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 1</p>
                  <h2 className="font-display text-2xl font-extrabold">Get your server API key</h2>
                </div>
              </div>
              <ol className="space-y-3 text-sm leading-relaxed text-base-content/68">
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">1</span>
                  <span>Make sure your server is listed and published. Listings are managed by our admin team — email us if you need to be added.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">2</span>
                  <span>
                    Ask the admin team for your server&apos;s API key. Administrators can view it under{" "}
                    <Link href="/admin/servers" className="font-bold text-primary hover:underline">
                      Admin → Servers
                    </Link>{" "}
                    → [server] → <b>Server API key</b>. Keys are stored privately and are not shown publicly.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">3</span>
                  <span>Copy the key into your poller or bridge configuration. Never share it publicly or commit it to a public repository; if it is exposed, ask the admin team to replace it.</span>
                </li>
              </ol>
              <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/8 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">API base URL</p>
                <code className="mt-1 block break-all font-mono text-sm font-bold text-primary">{base}</code>
              </div>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Settings2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 2</p>
                  <h2 className="font-display text-2xl font-extrabold">Configure your reward listener</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                The Hytale Server List does not require you to install a specific plugin. Any tool that can
                make HTTP requests can deliver rewards by polling the check endpoint and posting a claim
                after delivery. If you already run a standard Votifier listener, keep it and add a small
                bridge or poller for this HTTP API — a standard Votifier client cannot connect to
                {" "}<code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-xs">/api/v1</code>{" "}
                directly. Configure your poller with these values:
              </p>
              <div className="surface-soft mt-4 overflow-hidden rounded-2xl">
                <table className="table table-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                      <th>Setting</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr><td className="text-xs font-bold">API base URL</td><td className="break-all font-mono text-xs">{base}</td></tr>
                    <tr><td className="text-xs font-bold">Server key</td><td className="text-xs text-base-content/65">Your private server key, provided by the admin team</td></tr>
                    <tr><td className="text-xs font-bold">Check interval</td><td className="text-xs text-base-content/65">Every 10–30 seconds per online player</td></tr>
                    <tr><td className="text-xs font-bold">Claim window</td><td className="text-xs text-base-content/65">Only votes from the last 24 hours can be claimed</td></tr>
                    <tr><td className="text-xs font-bold">Reward command</td><td className="text-xs text-base-content/65">Your own command, e.g. give coins or a crate key</td></tr>
                  </tbody>
                </table>
              </div>

              <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Pseudo-configuration</p>
              <pre className="thin-scroll mt-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1428] p-4 text-xs leading-relaxed text-slate-200">
                <code>{`# Example HTTP poller configuration (adapt to your plugin or script)
api_base: "${base}"
server_key: "YOUR_SERVER_API_KEY"
poll_seconds: 15
reward_command: "give {player} vote_key 1"
# For each online player:
# 1. GET  ${base}?object=votes&element=claim&key=YOUR_SERVER_API_KEY&username={player}&format=json
# 2. If status == 1 -> deliver reward_command exactly once, then:
# 3. POST ${base}?action=post&object=votes&element=claim&key=YOUR_SERVER_API_KEY&username={player}&format=json`}</code>
              </pre>

              <p className="mt-5 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Manual check with curl</p>
              <pre className="thin-scroll mt-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1428] p-4 text-xs leading-relaxed text-slate-200">
                <code>{`# Check whether a player has an unclaimed vote
curl "${base}?object=votes&element=claim&key=YOUR_KEY&username=Orbiter&format=json"
# -> { "status": 1, "identifier": null }

# After delivering the reward, mark that vote as claimed
curl -X POST "${base}?action=post&object=votes&element=claim&key=YOUR_KEY&username=Orbiter&format=json"
# -> { "status": 1, "identifier": null }`}</code>
              </pre>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <ListChecks className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 3</p>
                  <h2 className="font-display text-2xl font-extrabold">Test the full flow</h2>
                </div>
              </div>
              <ul className="space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "Open your server's vote page on this site, enter a test Hytale username and submit. You should see the monthly vote count increase immediately.",
                  "Wait a few seconds, then call the check/status endpoint with the same username. A numeric response of 1 means the vote is waiting to be claimed.",
                  "Mark it as claimed with a POST request. You should receive 1.",
                  "Call the check endpoint again. It should now return 2 (voted and claimed).",
                  "Repeat the vote test with the same username and network — it should be rejected by the 24-hour cooldown.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/servers" className="btn btn-primary btn-sm rounded-xl gap-2 font-bold">
                  <Vote className="h-4 w-4" aria-hidden="true" /> Find a vote page to test
                </Link>
                <Link href="/help/api" className="btn btn-outline btn-sm rounded-xl gap-2 font-bold">
                  <Code2 className="h-4 w-4" aria-hidden="true" /> Full API docs
                </Link>
              </div>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">Troubleshooting</h2>
              <div className="mt-4 space-y-3">
                {[
                  { q: "The check endpoint always returns 0", a: "Confirm the key belongs to the right server, the username matches exactly what was typed on the vote page (case-insensitive), and the vote was cast within the last 24 hours. Also remember votes reset for the monthly leaderboard, but individual votes remain claimable for 24 hours." },
                  { q: "Claim returns 0", a: "The vote may already have been claimed, may be older than 24 hours, or the username may not match. Use POST (or GET with action=post) for claims, and check the status endpoint first — a status of 2 means it was already claimed. Claims are atomic, so each unclaimed vote can only be consumed once." },
                  { q: "Players say they voted but have no reward", a: "Ask them to confirm the exact username they entered. Reward pollers check per online player, so the player usually needs to be online when the poll runs. Make sure your poller or bridge is running and logging errors — a standard Votifier listener will not work without a bridge for this HTTP pull/claim API." },
                  { q: "Can I fetch the monthly top voters?", a: "Yes. Use object=servers&element=voters with your server key and month=current or previous. See the API documentation for parameter details and limits; reporting responses may be cached for up to 3 minutes." },
                ].map((item) => (
                  <details key={item.q} className="collapse collapse-plus surface-soft rounded-2xl">
                    <summary className="collapse-title pr-10 text-sm font-bold">{item.q}</summary>
                    <div className="collapse-content">
                      <p className="text-sm leading-relaxed text-base-content/65">{item.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28">
            <div className="surface rounded-3xl p-5">
              <p className="eyebrow mb-1.5">Checklist</p>
              <h2 className="font-display text-lg font-extrabold">Setup at a glance</h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-base-content/65">
                {[
                  "Server is listed and published",
                  "API key received from the admin team",
                  "Reward listener configured with key",
                  "Poll interval set to 10–30 seconds",
                  "Test vote checked, rewarded and claimed",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="surface-soft rounded-3xl p-5">
              <p className="eyebrow mb-1.5">Helpful links</p>
              <div className="space-y-2">
                <Link href="/help/api" className="btn btn-outline btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <Terminal className="h-4 w-4" aria-hidden="true" /> API documentation
                </Link>
                <Link href="/your-server" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <Server className="h-4 w-4" aria-hidden="true" /> Get listed
                </Link>
                <Link href="/help" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <LifeBuoy className="h-4 w-4" aria-hidden="true" /> Help &amp; FAQ
                </Link>
                <Link href="/blog/best-hytale-servers-this-week-most-voted" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <CircleDollarSign className="h-4 w-4" aria-hidden="true" /> Why votes matter
                </Link>
              </div>
            </div>
            <div className="surface rounded-3xl bg-gradient-to-br from-primary/15 via-base-100 to-[var(--brand-gold)]/10 p-5">
              <p className="eyebrow mb-1.5">Good to know</p>
              <h2 className="font-display text-lg font-extrabold">Rewards are optional</h2>
              <p className="mt-2 text-xs leading-relaxed text-base-content/65">
                You are not required to reward votes. Many communities simply ask players to support them
                because it helps new players discover the world.
              </p>
              <Link href="/servers" className="btn btn-primary btn-sm mt-3 w-full rounded-xl gap-2 font-bold">
                Browse servers <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
