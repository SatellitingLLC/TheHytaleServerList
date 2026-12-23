import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Braces, CheckCircle2, Code2, KeyRound, ShieldCheck, Terminal } from "lucide-react";
import { PageHero } from "@/components/ui";
import { getSiteUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "API Documentation",
  description:
    "API documentation for The Hytale Server List: check vote status, mark votes as claimed, retrieve voter lists and votes, and fetch server details using your server API key.",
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
        description="Retrieve vote information and manage vote rewards for your Hytale server. Check whether a player has voted, mark a vote as claimed after issuing a reward, read voter lists for leaderboards, and fetch your listing details."
        crumbs={[{ label: "Home", href: "/" }, { label: "Help & FAQ", href: "/help" }, { label: "API Documentation" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Terminal className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">HTTP API</p>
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
                The Hytale Server List API lets server owners retrieve vote information and manage
                vote rewards. You can use it to check whether a player has voted, mark a vote as
                claimed after issuing a reward, retrieve voter lists, and access your server&apos;s
                listing information. The API is an alternative to native Votifier push; most servers
                should use Votifier unless their hosting environment prevents incoming connections.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Every request goes to a single endpoint and is authenticated with your server&apos;s
                private{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">key</code>{" "}
                query parameter. Each listed server has its own key. Open{" "}
                <Link href="/manage/servers" className="font-bold text-primary hover:underline">
                  Manage servers
                </Link>{" "}
                → <b>Edit</b> next to your server to view and copy the <b>Server API key</b>. Requests
                without a valid key are rejected with HTTP 401.
              </p>

              <div className="mt-4 rounded-2xl border border-warning/35 bg-warning/10 p-4" role="note">
                <p className="text-xs font-extrabold uppercase tracking-wider text-base-content/60">
                  Optional alternative to Votifier push
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-base-content/72">
                  Native Votifier push (V2 token/HMAC recommended, V1 RSA legacy) is the default
                  reward path for Hytale servers; see the{" "}
                  <Link href="/votifier-setup" className="font-bold text-primary hover:underline">
                    Votifier setup guide
                  </Link>
                  . Use this API instead when your host or plugin cannot open a listener port, or
                  when you need reporting and an explicit claim step. Pick one reward path per
                  server: do not use Votifier push and pull/claim for the same server, or players
                  may be rewarded twice.
                </p>
              </div>

              <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/8 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Base URL</p>
                <code className="mt-1 block break-all font-mono text-sm font-bold text-primary">{base}</code>
                <p className="mt-1.5 text-xs leading-relaxed text-base-content/55">
                  Compatibility alias: <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">/api</code>{" "}
                  routes to the same handlers as <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">/api/v1</code>.
                  Use HTTPS in production.
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="surface-soft flex items-start gap-3 rounded-2xl p-4">
                  <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-base-content/65">
                    Keep your key secret. Anyone with it can read your votes and mark them as claimed.
                  </p>
                </div>
                <div className="surface-soft flex items-start gap-3 rounded-2xl p-4">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-base-content/65">
                    Checks and claims only consider votes from the last 24 hours. Claims are permanent
                    and atomic — one unclaimed vote is consumed per successful claim.
                  </p>
                </div>
                <div className="surface-soft flex items-start gap-3 rounded-2xl p-4">
                  <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <p className="text-xs leading-relaxed text-base-content/65">
                    Reporting endpoints can be cached for up to 3 minutes. Claim checks, claims and
                    errors are never cached.
                  </p>
                </div>
              </div>
            </section>

            <section id="claim" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">02 · Votes</p>
              <h2 className="font-display text-2xl font-extrabold">Check if a player has voted</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Checks whether the given Hytale username has voted for your server in the last 24
                hours and whether that vote is unclaimed or already claimed. Use it from your poller,
                script or plugin. Usernames are trimmed, must be 2–32 characters, and are matched
                case-insensitively.
              </p>
              <div className="mt-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-base-content/50">Request</p>
                <Code>{`GET ${base}?object=votes&element=claim&key={ServerKey}&username={Username}`}</Code>
                <p className="text-xs leading-relaxed text-base-content/55">
                  Default responses are plain numeric text. Add <code>format=json</code> or an{" "}
                  <code>identifier</code> value to receive JSON instead.
                </p>
              </div>
              <div className="mt-4">
                <ParamTable
                  rows={[
                    ["object", "Must be votes.", "Yes"],
                    ["element", "Must be claim.", "Yes"],
                    ["key", "Your private server API key.", "Yes"],
                    ["username", "Hytale username entered on the vote page (trimmed, 2–32 characters; case-insensitive).", "Yes"],
                    ["identifier", "Optional passthrough value up to 200 characters. When supplied, the response is JSON and echoes this value.", "No"],
                    ["format", "Set to json for a JSON response. Omit or leave empty for plain numeric text; other values return 400.", "No"],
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
                        <tr><td className="font-mono font-extrabold">1</td><td className="text-xs text-base-content/65">Has voted and the vote is unclaimed</td></tr>
                        <tr><td className="font-mono font-extrabold">2</td><td className="text-xs text-base-content/65">Has voted and the vote is already claimed</td></tr>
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
                Marks the player&apos;s most recent unclaimed vote from the last 24 hours as claimed.
                Call this after delivering the in-game reward.{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">POST</code>{" "}
                is the canonical method; a{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">GET</code>{" "}
                request with{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">action=post</code>{" "}
                is also supported for simple HTTP clients. Any{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">POST</code>{" "}
                to <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">object=votes&amp;element=claim</code>{" "}
                is treated as a claim. Claims are atomic, so the same vote cannot be claimed twice.
                Usernames follow the same 2–32 character, case-insensitive rule;{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">identifier</code>{" "}
                is optional and limited to 200 characters.
              </p>
              <div className="mt-4 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-base-content/50">Request</p>
                <Code>{`POST ${base}?action=post&object=votes&element=claim&key={ServerKey}&username={Username}`}</Code>
                <Code>{`GET  ${base}?action=post&object=votes&element=claim&key={ServerKey}&username={Username}`}</Code>
                <p className="text-xs leading-relaxed text-base-content/55">
                  On a POST request you can send parameters in the query string, in a JSON object
                  body, or in a form body; the GET alternative uses the query string only. JSON body
                  values must be strings, numbers or booleans (arrays and nested objects return 400;
                  null values are skipped), and form body values must be strings. Unsupported POST
                  content types return 415. Use <code>format=json</code> (or pass{" "}
                  <code>identifier</code>) for JSON output; otherwise the response is plain numeric
                  text.
                </p>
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
                Returns voters for the current or previous UTC calendar month, ranked by vote count
                and then nickname. Usernames are grouped case-insensitively. Use this for monthly
                leaderboards and top-voter rewards; each response returns at most the top 1,000
                voters, and <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">total_voters</code>{" "}
                is the number of distinct voters for the month before that limit is applied.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-base-content/55">
                Compatibility note: the optional <code>rank</code> parameter is accepted only with the value{" "}
                <code>nickname</code>; any other value returns 400. It is retained for older clients and does
                not change ordering (votes, then nickname).
              </p>
              <div className="mt-4">
                <Code>{`GET ${base}?object=servers&element=voters&key={ServerKey}&month=current&format=json&limit=100`}</Code>
              </div>
              <div className="mt-4">
                <ParamTable
                  rows={[
                    ["month", "current or previous. Defaults to current; any other value returns 400.", "No"],
                    ["format", "json or html. Defaults to json; any other value returns 400.", "No"],
                    ["limit", "Number of voters to return, a positive integer from 1 to 1000. Defaults to 100; non-integer or values below 1 return 400, and values above 1000 are clamped to 1000.", "No"],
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
                Returns individual votes for your server, newest first. Results are limited to the
                last 1,000 votes. Use <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">nickname</code>{" "}
                to filter for a single player&apos;s history: the value is trimmed, must be 2–32
                characters, and is matched case-insensitively as a literal string (no wildcard
                matching). The filter scans the most recent 1,000 votes, then applies limit (default
                100).
              </p>
              <div className="mt-4">
                <Code>{`GET ${base}?object=servers&element=votes&key={ServerKey}&format=json&limit=100&nickname=Orbiter`}</Code>
              </div>
              <div className="mt-4">
                <ParamTable
                  rows={[
                    ["format", "json or html. Defaults to json; any other value returns 400.", "No"],
                    ["limit", "Number of votes to return, a positive integer from 1 to 1000. Defaults to 100; non-integer or values below 1 return 400, and values above 1000 are clamped to 1000.", "No"],
                    ["nickname", "Optional case-insensitive literal username filter (trimmed, 2–32 characters; % and _ are not wildcards).", "No"],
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
                Returns the public details of your listing in JSON. Version, status, player counts,
                maximum players and uptime are site-maintained listing snapshots, not live server
                pings — they are currently updated by the site team, with automated server querying
                planned for later. Listing owners cannot edit these fields. The response includes:
              </p>
              <div className="mt-4">
                <Code>{`GET ${base}?object=servers&element=detail&key={ServerKey}`}</Code>
                <p className="mt-2 text-xs leading-relaxed text-base-content/55">
                  This endpoint always returns JSON. For compatibility, <code>format</code> accepts an empty
                  value, <code>json</code> or <code>html</code> (any other value returns 400), but{" "}
                  <code>html</code> does not change the JSON response.
                </p>
              </div>
              <div className="mt-4">
                <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-base-content/50">Example response</p>
                <Code>{`{
  "id": "…",
  "server_number": 1,
  "slug": "histatu-network",
  "name": "Histatu Network",
  "address": "play.histatu.net:5520",
  "ip": "play.histatu.net",
  "port": 5520,
  "country": "United States",
  "country_code": "US",
  "version": "0.8.3",
  "tags": ["survival", "mmorpg"],
  "status": "online",
  "players": 32,
  "max_players": 7000,
  "uptime": 99.98,
  "votes": { "month": 842, "total": 32500 },
  "rating": { "average": 4.75, "count": 4 },
  "featured": true,
  "sponsored": false,
  "created_at": "2026-03-07T…",
  "updated_at": "2026-12-21T…",
  "url": "https://your-domain.com/server/1/histatu-network"
}`}</Code>
              </div>
            </section>

            <section id="errors" className="surface scroll-mt-28 rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">07 · Good practice</p>
              <h2 className="font-display text-2xl font-extrabold">Errors, limits &amp; tips</h2>

              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Route-generated and handled error responses are JSON with an{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">error</code> message
                and use <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">Cache-Control: no-store</code>.
                Use only the documented parameters and formats; invalid or malformed requests are rejected with a{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">400</code> JSON error.
                POST requests with unsupported body content types receive{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">415</code>. This
                route exports <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">GET</code>,{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">POST</code> and{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">OPTIONS</code>{" "}
                (<code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">OPTIONS</code> returns{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">204</code> with the CORS
                headers); requests with unsupported HTTP methods receive the framework&apos;s default{" "}
                <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">405</code> response
                rather than this JSON error shape.
              </p>

              <div className="surface-soft mt-4 overflow-x-auto rounded-2xl">
                <table className="table table-sm">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                      <th>Status</th>
                      <th>When</th>
                      <th>Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-mono text-xs font-bold">400</td>
                      <td className="text-xs text-base-content/65">Missing or invalid parameters, malformed request body, non-object JSON body, non-scalar JSON values, or unsupported object/element combination.</td>
                      <td className="text-xs text-base-content/65"><code>{`{ "error": "…" }`}</code></td>
                    </tr>
                    <tr>
                      <td className="font-mono text-xs font-bold">401</td>
                      <td className="text-xs text-base-content/65">Missing, malformed or unknown server API key.</td>
                      <td className="text-xs text-base-content/65"><code>{`{ "error": "…" }`}</code></td>
                    </tr>
                    <tr>
                      <td className="font-mono text-xs font-bold">415</td>
                      <td className="text-xs text-base-content/65">Unsupported POST request body content type.</td>
                      <td className="text-xs text-base-content/65"><code>{`{ "error": "…" }`}</code></td>
                    </tr>
                    <tr>
                      <td className="font-mono text-xs font-bold">500</td>
                      <td className="text-xs text-base-content/65">Unexpected server error.</td>
                      <td className="text-xs text-base-content/65"><code>{`{ "error": "…" }`}</code></td>
                    </tr>
                    <tr>
                      <td className="font-mono text-xs font-bold">503</td>
                      <td className="text-xs text-base-content/65">The public API is temporarily unavailable because server-side service configuration is missing.</td>
                      <td className="text-xs text-base-content/65"><code>{`{ "error": "The public API is temporarily unavailable." }`}</code></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/8 p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-base-content/55">Caching</p>
                <p className="mt-1.5 text-sm leading-relaxed text-base-content/68">
                  Reporting responses (server detail, voters list and votes list) send{" "}
                  <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">Cache-Control: public, max-age=180</code>.
                  Cached responses can be up to 3 minutes old, so cache them locally where possible.
                  Claim checks, claim updates and errors send{" "}
                  <code className="rounded bg-base-content/8 px-1.5 py-0.5 font-mono text-xs">Cache-Control: no-store</code>{" "}
                  and must not be cached.
                </p>
              </div>

              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "A missing, malformed or unknown key returns HTTP 401 with JSON { \"error\": \"…\" }.",
                  "A missing or invalid parameter returns HTTP 400 with JSON { \"error\": \"…\" }. Usernames are trimmed and must be 2–32 characters; identifiers are at most 200 characters.",
                  "Votes are recorded against a hashed network-address fingerprint (IP-based HMAC). Only one vote per server per 24 hours is accepted from the same network address.",
                  "Vote claims only apply to votes from the last 24 hours. Older votes can no longer be claimed, but they still count in voter totals. Claims are atomic and permanent.",
                  "If you poll for claims, use a sensible interval (10–30 seconds) and only claim after delivering the reward.",
                  "Voting does not require a site account. The username is supplied by the voter, so treat vote rewards as a community trust system rather than strong identity verification.",
                  "Keep your API key secret. You can copy it from Manage servers → Edit listing; contact the admin team if you believe it has been exposed.",
                ].map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/votifier-setup" className="btn btn-primary btn-sm rounded-xl gap-2 font-bold">
                  Vote rewards setup guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
                Handled responses include{" "}
                <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[10px]">Access-Control-Allow-Origin: *</code>{" "}
                and allow GET, POST and OPTIONS; framework 405 responses bypass these route headers.
                You can call the API from browser tools, bots and server-side plugins. Check a vote,
                deliver the reward, then mark it as claimed.
              </span>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
