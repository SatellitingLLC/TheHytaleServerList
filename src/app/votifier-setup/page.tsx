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
  RadioTower,
  Server,
  Settings2,
  ShieldCheck,
  Terminal,
  Vote,
} from "lucide-react";
import { PageHero } from "@/components/ui";
import { getSiteUrl } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Votifier & Vote Rewards Setup",
  description:
    "Set up native Votifier vote push for your Hytale server — V2 token/HMAC (recommended) or V1 RSA (legacy) — or use the optional HTTP pull/claim vote-rewards API.",
};

const base = `${getSiteUrl()}/api/v1`;

export default function VotifierSetupPage() {
  return (
    <>
      <PageHero
        eyebrow="Server owner guide"
        title="Votifier & Vote Rewards Setup"
        description="Native Votifier push is the standard way to reward voters on The Hytale Server List. When a player votes, we push the vote straight to your Hytale server's Votifier listener — V2 (token/HMAC, recommended) or V1 (RSA, legacy). An optional HTTP pull/claim API is available for hosts that cannot open a listener port."
        crumbs={[{ label: "Home", href: "/" }, { label: "Votifier Setup" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <RadioTower className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Native push</p>
              <p className="mt-0.5 text-xs text-base-content/55">V2 recommended · TCP 8192</p>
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
                on this site), and your server needs to learn about the vote and deliver the reward. The
                Hytale Server List handles the second part with <b>native Votifier push</b>: after a vote is
                recorded, the site connects to your server&apos;s Votifier-compatible listener over TCP and
                sends the vote packet.
              </p>
              <div className="mt-5 rounded-2xl border border-primary/25 bg-primary/8 p-4 text-sm leading-relaxed text-base-content/75" role="note">
                <p className="flex items-center gap-2 font-extrabold text-base-content">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Standard Votifier push is supported — no separate polling script required
                </p>
                <p className="mt-1">
                  The site acts as a Votifier client. <b>V2</b> (token + HMAC-SHA256 + challenge/ack) is
                  recommended. <b>V1</b> (legacy RSA) is supported for older listeners. Install a
                  Votifier-compatible mod on your Hytale server, open its TCP port, and configure the target
                  in Admin → Servers.
                </p>
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-4">
                {[
                  { n: "1", title: "Install a listener", text: "Add a Votifier-compatible mod to your Hytale server. It listens on TCP port 8192 by default." },
                  { n: "2", title: "Configure in Admin", text: "Enable Votifier vote push and enter the host, port, protocol and V2 token or V1 public key." },
                  { n: "3", title: "Player votes", text: "The site records the vote, then pushes it to your listener after the voter's confirmation." },
                  { n: "4", title: "Listener rewards", text: "Your mod grants the in-game perk. Check last delivery status on the admin server page." },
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
                  <Server className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 1</p>
                  <h2 className="font-display text-2xl font-extrabold">Install a Votifier listener mod</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                Install a Votifier-compatible listener mod on your Hytale server — for example a HyVotifier
                or HSL_Votifier-style mod, or any listener that speaks Votifier v2 or v1. The mod opens a
                TCP listener (default port <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-xs">8192</code>)
                and runs your reward command when a valid vote arrives.
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "Use a port separate from your Hytale game port (for example game port 5520, Votifier port 8192). Do not point Votifier at the game port.",
                  "Open the Votifier TCP port in your host panel, firewall and any NAT/port forwarding so the site can reach it from the internet. If your host supports source-IP allow-listing, restrict the port to the site's outbound IP.",
                  "Use a public hostname or IP that resolves to your server. The site rejects loopback, private, link-local, CGNAT, multicast, unspecified and reserved addresses, and rejects ports below 1024 when sending.",
                  "The host must be reachable over outbound TCP from the Next.js server. On serverless platforms, make sure outbound TCP and background work after the response are supported (see the README).",
                  "Configure the reward command in the listener mod (give a crate key, currency or perk). Reward commands are mod-specific — see your mod's documentation.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Settings2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 2</p>
                  <h2 className="font-display text-2xl font-extrabold">Configure Votifier push in Admin</h2>
                </div>
              </div>
              <ol className="space-y-3 text-sm leading-relaxed text-base-content/68">
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">1</span>
                  <span>
                    Make sure your server is listed and published, then open{" "}
                    <Link href="/admin/servers" className="font-bold text-primary hover:underline">
                      Admin → Servers
                    </Link>{" "}
                    → [server] → <b>Votifier vote push</b>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">2</span>
                  <span>
                    Enable <b>Votifier vote push</b>, choose <b>V2</b> (recommended) or <b>V1</b> (legacy), enter your listener&apos;s public hostname/IP and TCP port (default 8192), and save the server.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">3</span>
                  <span>
                    Keep the service name exactly as shown: <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-xs font-bold">The Hytale Server List</code>. It is the token key in V2 listener configs and the service name in V1 vote packets.
                  </span>
                </li>
              </ol>

              <div className="mt-5 rounded-2xl border border-base-content/10 bg-base-200/50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Service name (read-only)</p>
                  <span className="badge badge-primary badge-sm font-bold">V2 key</span>
                </div>
                <code className="mt-1.5 block break-all font-mono text-sm font-bold text-primary">The Hytale Server List</code>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-success/30 bg-success/8 p-4">
                  <p className="flex items-center gap-2 text-sm font-extrabold">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    V2 — token + HMAC (recommended)
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-base-content/65">
                    In Admin, click <b>Generate</b> (or paste your own secret of at least 16 characters) and
                    copy the token. Add it to your listener config under the key{" "}
                    <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">The Hytale Server List</code>.
                    The token is stored privately on the site and is never exposed publicly; it is not sent in
                    plaintext over the wire — it keys the HMAC-SHA256 signature over the challenge-bound vote
                    payload.
                  </p>
                  <p className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Listener JSON config snippet</p>
                  <pre className="thin-scroll mt-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1428] p-4 text-xs leading-relaxed text-slate-200">
                    <code>{`{ "Tokens": { "The Hytale Server List": "<token>" } }`}</code>
                  </pre>
                  <p className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">NuVotifier-style config.yml equivalent</p>
                  <pre className="thin-scroll mt-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1428] p-4 text-xs leading-relaxed text-slate-200">
                    <code>{`tokens:\n  The Hytale Server List: "<token>"`}</code>
                  </pre>
                  <p className="mt-3 text-xs leading-relaxed text-base-content/60">
                    V2 handshake: the listener greets with <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">VOTIFIER 2 &lt;challenge&gt;</code>,
                    the site signs <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{`{"serviceName","username","address","timestamp","challenge"}`}</code> with
                    HMAC-SHA256 using the token, sends the framed packet, and waits for a JSON acknowledgement
                    such as <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{`{"status":"ok"}`}</code>.
                  </p>
                </div>

                <div className="rounded-2xl border border-base-content/10 bg-base-200/40 p-4">
                  <p className="flex items-center gap-2 text-sm font-extrabold">
                    <KeyRound className="h-4 w-4 shrink-0 text-base-content/60" aria-hidden="true" />
                    V1 — legacy RSA
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-base-content/65">
                    In Admin, choose protocol <b>V1</b> and paste the full contents of your listener mod&apos;s{" "}
                    <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">mods/HSL_Votifier/rsa/public.key</code>{" "}
                    file into the <b>V1 RSA public key</b> field. PEM or bare base64 is accepted; the key must be
                    RSA 2048-bit or stronger. Never paste a private key.
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-base-content/60">
                    V1 encrypts a newline-delimited <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">VOTE</code>{" "}
                    packet with RSA PKCS#1 v1.5 and sends it to the listener. There is no token, no challenge
                    and no acknowledgement, so the site can only report best-effort delivery after the packet
                    is written. V1 is less secure and less verifiable — use V2 whenever your listener supports it.
                  </p>
                </div>
              </div>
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
                  "Open your server's vote page on this site, enter a test Hytale username and submit. The monthly vote count should increase immediately — push delivery happens after your confirmation and never blocks or fails the vote.",
                  "Return to Admin → Servers → [server]. The Votifier section shows the last delivery status (ok or error), timestamp and any safe error message.",
                  "Check your listener mod's logs and confirm the reward command ran. With V2, status ok means the listener acknowledged the signed packet; with V1 there is no acknowledgement, so only a completed write is reported.",
                  "Repeat the vote test with the same username and network — it should be rejected by the 24-hour cooldown.",
                  "Pushes are attempted once and are not retried automatically. If the listener was offline during a vote, the vote still counts but that push is not replayed.",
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
                  <Code2 className="h-4 w-4" aria-hidden="true" /> Optional pull/claim API docs
                </Link>
              </div>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Terminal className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Alternative</p>
                  <h2 className="font-display text-2xl font-extrabold">Optional HTTP pull/claim API</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                If your host or plugin cannot open a listener port, or you need reporting and an explicit
                claim step, you can use the optional HTTP pull/claim API instead of Votifier push. Each listed
                server has a private API key under Admin → Servers → [server] → <b>Server API key</b>. Your
                script or plugin checks whether a username voted in the last 24 hours, delivers the reward,
                then marks the vote as claimed.
              </p>
              <div className="mt-4 rounded-2xl border border-warning/35 bg-warning/10 p-4 text-sm leading-relaxed text-base-content/75" role="note">
                <p className="font-extrabold text-base-content">Pick one reward path per server</p>
                <p className="mt-1">
                  Do not enable Votifier push and also poll/claim votes for the same server — players could
                  receive the reward twice. If you switch paths, disable the old one first.
                </p>
              </div>
              <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/8 p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">API base URL (optional pull/claim)</p>
                <code className="mt-1 block break-all font-mono text-sm font-bold text-primary">{base}</code>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-base-content/55">
                Check status:{" "}
                <code className="break-all rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">GET {base}?object=votes&amp;element=claim&amp;key=YOUR_KEY&amp;username=PLAYER&amp;format=json</code>
                {" "}→ status 0 (none), 1 (unclaimed) or 2 (claimed). After rewarding, mark it claimed with a POST to the same URL. Votes are claimable for 24 hours. See the{" "}
                <Link href="/help/api" className="font-bold text-primary hover:underline">
                  full API documentation
                </Link>{" "}
                for parameters, examples and reporting endpoints.
              </p>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <h2 className="font-display text-2xl font-extrabold">Troubleshooting</h2>
              <div className="mt-4 space-y-3">
                {[
                  {
                    q: "The last delivery status says error / connection refused or timed out",
                    a: "Confirm the listener mod is running, the host resolves to the right machine, the port matches the mod's listener port (default 8192), and that the TCP port is open in your host firewall, panel and NAT. Also check that your host allows outbound TCP from the site. Pushes are single-attempt and not retried automatically, so cast another test vote after fixing the target.",
                  },
                  {
                    q: "The delivery error mentions a blocked or private target, or an invalid port",
                    a: "The site only sends to public IP addresses and ports 1024 or higher. A hostname that resolves to loopback, private, link-local, CGNAT, multicast, unspecified or reserved addresses is rejected. Use the server's public hostname/IP and a port such as 8192 — not the game port.",
                  },
                  {
                    q: "V2 vote is rejected / invalid signature / token mismatch",
                    a: "Make sure the token in Admin exactly matches the token configured for the key \"The Hytale Server List\" in your listener, including case and punctuation. Regenerate or copy the token again from Admin → Servers → [server] → Votifier vote push and paste it into the listener config, then reload the mod. Check that the service name is exactly \"The Hytale Server List\".",
                  },
                  {
                    q: "V1 vote fails / invalid public key",
                    a: "Paste the full contents of the listener's rsa/public.key file (PEM or bare base64). The key must be RSA 2048-bit or stronger; never paste a private key. Make sure the listener is using the matching key pair. Remember V1 has no acknowledgement, so a successful status only means the encrypted packet was written to the socket.",
                  },
                  {
                    q: "The vote counted but the player did not get a reward",
                    a: "Check the last delivery status and error in Admin, then check your listener mod's logs and reward command. Confirm the player typed the exact username they use in-game. With V2, status ok means the listener accepted the packet; a problem after that is inside the mod or reward command. With V1 there is no ack. Also check you have not enabled both Votifier push and pull/claim for the same server.",
                  },
                  {
                    q: "Pull/claim API always returns 0",
                    a: "Confirm the API key belongs to the right server, the username matches exactly what was typed on the vote page (case-insensitive), and the vote was cast within the last 24 hours. Also remember votes reset for the monthly leaderboard, but individual votes remain claimable for 24 hours. If you use Votifier push, you do not need to poll or claim at all.",
                  },
                  {
                    q: "What does the site store and send?",
                    a: "Votifier host, port, protocol and token/public key are stored privately and readable only by administrators and trusted server-side code. When a server enables Votifier push, the voter's username, a network address (the voter's IP, or 127.0.0.1 when no trusted proxy address is available) and the vote timestamp are sent to that server's listener as part of the Votifier protocol. The site's own vote table still stores only an HMAC fingerprint of the voter's address. Delivery attempts are logged in an admin-only audit table.",
                  },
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
                  "Votifier listener mod installed on the Hytale server",
                  "TCP port open and reachable on a public hostname/IP (default 8192)",
                  "V2 token or V1 RSA public key saved in Admin",
                  "Service name is exactly The Hytale Server List",
                  "Test vote delivered — last status shows ok",
                  "Only one reward path enabled (push or pull/claim)",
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
                  <Terminal className="h-4 w-4" aria-hidden="true" /> Optional API docs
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
