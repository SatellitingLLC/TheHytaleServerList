import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Braces, CheckCircle2, Code2, KeyRound, ShieldCheck, Terminal } from "lucide-react";
import { PageHero } from "@/components/ui";
import { getSiteUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "API Documentation",
  description:
    "Public API for The Hytale Server List: check vote status, claim votes, list voters and votes, and fetch server details using your server API key.",
};

function Code({ children }: { children: string }) {
  return (
    <pre className="thin-scroll overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1428] p-4 text-xs leading-relaxed text-slate-200">
      <code>{children}</code>
    </pre>
  );
}

function ParamTable({ rows }: { rows: [string, string, string][] }) {
  return (
    <div className="surface-soft overflow-x-auto rounded-2xl">
      <table className="table table-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
            <th>Parameter</th>
            <th>Description</th>
            <th>Required</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, desc, req]) => (
            <tr key={name}>
              <td className="whitespace-nowrap font-mono text-xs font-bold">{name}</td>
              <td className="text-xs leading-relaxed text-base-content/65">{desc}</td>
              <td className="whitespace-nowrap text-xs font-bold">{req}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const NAV = [
  { id: "overview", label: "Overview & authentication" },
  { id: "claim", label: "Check vote status" },
  { id: "post-claim", label: "Mark a vote as claimed" },
  { id: "voters", label: "List voters" },
  { id: "votes", label: "List votes" },
  { id: "detail", label: "Server details" },
  { id: "errors", label: "Errors, limits & tips" },
];

export default function ApiDocsPage() {
  const base = `${getSiteUrl()}/api/v1`;

  return (
    <>
      <PageHero
        eyebrow="Developer docs"
        title="Server List API"
        description="A simple HTTP API for Hytale server owners. Check whether a player voted, mark votes as claimed for rewards, pull voter lists for leaderboards and fetch your server's public details."
        crumbs={[{ label: "Home", href: "/" }, { label: "Help & FAQ", href: "/help" }, { label: "API Documentation" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">REST over HTTPS</p>
              <p className="mt-0.5 text-xs text-base-content/55">JSON &amp; HTML · CORS enabled</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-9">
        <div className="section-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="min-w-0 space-y-6">
            <section id="overview" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">01 · Getting started</p>
              <h2 className="font-display text-2xl font-extrabold">Overview &amp; authentication</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Every request targets a single endpoint and is authenticated with your server&apos;s private{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">key</code>. Each listed
                server gets its own API key, visible to administrators on the{" "}
                <Link href="/admin/servers" className="font-bold text-primary hover:underline">
                  server edit page
                </Link>
                . Requests without a valid key are rejected.
              </p>
              <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/8 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Base URL</p>
                <code className="mt-1 block break-all font-mono text-sm font-bold text-primary">{base}</code>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="surface-soft flex items-start gap-3 rounded-2xl p-4">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-base-content/65">
                    Keep your key secret. Anyone with it can read your votes and mark them as claimed.
                  </p>
                </div>
                <div className="surface-soft flex items-start gap-3 rounded-2xl p-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-base-content/65">
                    Vote claims only consider votes cast in the last 24 hours. Claims are permanent.
                  </p>
                </div>
              </div>
            </section>

            <section id="claim" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">02 · Votes</p>
              <h2 className="font-display text-2xl font-extrabold">Check if a player has voted</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Use this endpoint from your reward plugin or a custom dashboard. It checks whether the given
                Hytale username has voted for your server in the last 24 hours and whether the vote has
                already been claimed. Usernames are matched case-insensitively.
              </p>
              <div className="mt-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-base-content/50">Request</p>
                <Code>{`GET ${base}?object=votes&element=claim&key={ServerKey}&username={Username}`}</Code>
              </div>
              <div className="mt-4">
                <ParamTable
                  rows={[
                    ["object", "Must be votes.", "Yes"],
                    ["element", "Must be claim.", "Yes"],
                    ["key", "Your server API key.", "Yes"],
                    ["username", "Hytale username entered on the vote page (case-insensitive).", "Yes"],
                    ["identifier", "Optional passthrough ID. When supplied, the response is JSON and echoes the identifier.", "No"],
                    ["format", "Set to json for a JSON response. Default is a plain numeric status.", "No"],
                  ]}
                />
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Numeric responses</p>
                  <div className="surface-soft overflow-hidden rounded-2xl">
                    <table className="table table-sm">
                      <tbody>
                        <tr><td className="font-mono font-extrabold">0</td><td className="text-xs text-base-content/65">Not found — no vote in the last 24 hours</td></tr>
                        <tr><td className="font-mono font-extrabold">1</td><td className="text-xs text-base-content/65">Has voted and not claimed</td></tr>
                        <tr><td className="font-mono font-extrabold">2</td><td className="text-xs text-base-content/65">Has voted and already claimed</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Example with identifier</p>
                  <Code>{`GET …?object=votes&element=claim&key=…&username=Orbiter&identifier=123

{
  "identifier": "123",
  "status": 1
}`}</Code>
                </div>
              </div>
            </section>

            <section id="post-claim" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">03 · Votes</p>
              <h2 className="font-display text-2xl font-extrabold">Mark a vote as claimed</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                After granting the in-game reward, mark the player&apos;s most recent unclaimed vote within the
                last 24 hours as claimed. You can send a <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">POST</code>{" "}
                request or include <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">action=post</code>{" "}
                in a GET request for simple HTTP clients.
              </p>
              <div className="mt-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-base-content/50">Request</p>
                <Code>{`POST ${base}?action=post&object=votes&element=claim&key={ServerKey}&username={Username}`}</Code>
                <Code>{`GET  ${base}?action=post&object=votes&element=claim&key={ServerKey}&username={Username}`}</Code>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Responses</p>
                  <div className="surface-soft overflow-hidden rounded-2xl">
                    <table className="table table-sm">
                      <tbody>
                        <tr><td className="font-mono font-extrabold">0</td><td className="text-xs text-base-content/65">No unclaimed vote found in the last 24 hours</td></tr>
                        <tr><td className="font-mono font-extrabold">1</td><td className="text-xs text-base-content/65">Vote claimed successfully</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Example</p>
                  <Code>{`curl -X POST "${base}?action=post&object=votes&element=claim&key=YOUR_KEY&username=Orbiter&format=json"

{ "status": 1, "identifier": null }`}</Code>
                </div>
              </div>
            </section>

            <section id="voters" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">04 · Reporting</p>
              <h2 className="font-display text-2xl font-extrabold">Get the list of voters</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Returns voters for the current or previous calendar month, ranked by vote count then
                nickname. Useful for monthly leaderboards and top-voter rewards. Limited to the top 1,000
                results.
              </p>
              <div className="mt-4">
                <Code>{`GET ${base}?object=servers&element=voters&key={ServerKey}&month=current&format=json&limit=100&rank=nickname`}</Code>
              </div>
              <div className="mt-4">
                <ParamTable
                  rows={[
                    ["month", "current or previous. Defaults to current.", "No"],
                    ["format", "json or html. Defaults to json.", "No"],
                    ["limit", "Number of voters to return, 1–1000. Defaults to 100.", "No"],
                    ["rank", "nickname (only nickname is supported).", "No"],
                  ]}
                />
              </div>
              <div className="mt-4">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Example JSON</p>
                <Code>{`{
  "month": "current",
  "server": "Histatu Network",
  "total_voters": 412,
  "voters": [
    { "nickname": "ruh", "votes": 43 },
    { "nickname": "YSoft", "votes": 41 }
  ]
}`}</Code>
              </div>
            </section>

            <section id="votes" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">05 · Reporting</p>
              <h2 className="font-display text-2xl font-extrabold">Get the list of votes</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Returns individual votes for your server, newest first. Results are limited to the last 1,000
                votes. Filter by nickname to look up a single player&apos;s history.
              </p>
              <div className="mt-4">
                <Code>{`GET ${base}?object=servers&element=votes&key={ServerKey}&format=json&limit=100&nickname=Orbiter`}</Code>
              </div>
              <div className="mt-4">
                <ParamTable
                  rows={[
                    ["format", "json or html. Defaults to json.", "No"],
                    ["limit", "Number of votes to return, 1–1000. Defaults to 100.", "No"],
                    ["nickname", "Optional case-insensitive username filter.", "No"],
                  ]}
                />
              </div>
              <div className="mt-4">
                <Code>{`{
  "server": "Histatu Network",
  "votes": [
    { "nickname": "Orbiter", "claimed": false, "date": "2026-12-21T18:30:00.000Z" }
  ]
}`}</Code>
              </div>
            </section>

            <section id="detail" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">06 · Server</p>
              <h2 className="font-display text-2xl font-extrabold">Get your server details</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Returns the public details of your listing in JSON — ideal for building your own status page,
                Discord bot or website widget.
              </p>
              <div className="mt-4">
                <Code>{`GET ${base}?object=servers&element=detail&key={ServerKey}`}</Code>
              </div>
              <div className="mt-4">
                <Code>{`{
  "id": "…",
  "name": "Histatu Network",
  "address": "play.histatu.net:5520",
  "port": 5520,
  "country": "United States",
  "version": "0.8.3",
  "tags": ["survival", "mmorpg"],
  "status": "online",
  "players": 32,
  "max_players": 7000,
  "uptime": 99.98,
  "votes": { "month": 842, "total": 33342 },
  "rating": { "average": 4.75, "count": 4 },
  "featured": true,
  "sponsored": false,
  "created_at": "2026-03-07T…",
  "updated_at": "2026-12-21T…"
}`}</Code>
              </div>
            </section>

            <section id="errors" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">07 · Good practice</p>
              <h2 className="font-display text-2xl font-extrabold">Errors, limits &amp; tips</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "A missing or unknown key returns HTTP 401 with { \"error\": \"Invalid server API key\" }.",
                  "Votes are recorded against a hashed network fingerprint. Only one vote per server per 24 hours is accepted from the same network and browser.",
                  "Vote claims only apply to votes from the last 24 hours. Older votes can no longer be claimed, but remain visible in reporting endpoints.",
                  "If you poll for claims, use a sensible interval (10–30 seconds) and only claim after delivering the reward to avoid double rewards.",
                  "Reporting endpoints are cached by your own integration, not by the API — please cache large voter lists for at least 1–3 minutes.",
                  "Voting does not require a site account. The username is supplied by the voter, so treat vote rewards as a community trust system rather than strong identity verification.",
                ].map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/votifier-setup" className="btn btn-primary btn-sm rounded-xl gap-2 font-bold">
                  Votifier setup guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/help" className="btn btn-outline btn-sm rounded-xl font-bold">
                  Help &amp; FAQ
                </Link>
              </div>
            </section>
          </div>

          <aside className="surface rounded-3xl p-5 lg:sticky lg:top-28">
            <p className="eyebrow mb-1.5">
              <Braces className="h-3.5 w-3.5" aria-hidden="true" /> On this page
            </p>
            <h2 className="font-display text-lg font-extrabold">Endpoints</h2>
            <nav className="mt-3 space-y-1" aria-label="API documentation sections">
              {NAV.map((item) => (
                <a key={item.id} href={`#${item.id}`} className="block rounded-xl px-2.5 py-2 text-sm font-semibold text-base-content/65 transition hover:bg-base-content/5 hover:text-primary">
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="divider-glow my-4" />
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-base-content/55">
              <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                All responses include permissive CORS headers so you can call the API from browser tools,
                bots and server-side plugins.
              </span>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
