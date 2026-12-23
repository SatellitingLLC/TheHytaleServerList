import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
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

export const metadata: Metadata = {
  title: "Votifier & Vote Rewards Setup",
  description:
    "Set up Votifier vote push for your Hytale server (V2 token/HMAC recommended, V1 RSA legacy), or use the optional HTTP pull/claim vote-rewards API for hosts that cannot accept incoming connections.",
};

export default function VotifierSetupPage() {
  return (
    <>
      <PageHero
        eyebrow="Server owner guide"
        title="Votifier & Vote Rewards Setup"
        description="Set up vote rewards for your Hytale server. Native Votifier push sends each vote to your server's Votifier listener over TCP; V2 (token and HMAC) is recommended and V1 (RSA) is supported for older listeners. If your host cannot accept incoming connections, use the optional HTTP pull/claim API instead."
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
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Vote className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">How it works</p>
                  <h2 className="font-display text-2xl font-extrabold">What Votifier does</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                When a player votes for your server on The Hytale Server List, the site records the
                vote and then connects to your server&apos;s Votifier-compatible listener over TCP to
                deliver it. Your listener mod reads the vote and runs your reward command, such as
                giving a crate key, currency or perk. Native Votifier push is the default reward path
                and needs no polling script on your side.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Votifier push is not the only option. If your host or plugin cannot accept incoming
                connections, you can use the optional{" "}
                <Link href="/help/api" className="font-bold text-primary hover:underline">
                  HTTP pull/claim API
                </Link>{" "}
                instead: your script checks whether a player voted in the last 24 hours, grants the
                reward, then marks the vote as claimed. Use one reward path per server. Do not set
                up both Votifier push and pull/claim for the same server, or players may receive the
                reward twice.
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-4">
                {[
                  { n: "1", title: "Install a listener", text: "Add a Votifier-compatible mod to your Hytale server. It listens on TCP port 8192 by default." },
                  { n: "2", title: "Configure push in Manage servers", text: "Open Manage servers, edit your listing and enable Votifier vote push with your listener host, port and V2 token or V1 RSA public key." },
                  { n: "3", title: "Player votes", text: "The site records the vote, then pushes it to your listener after the voter submits it." },
                  { n: "4", title: "Listener rewards", text: "Your mod grants the in-game perk. Check the last delivery status in Manage servers → Edit listing if a reward doesn't arrive." },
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
                  <ListChecks className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Before you start</p>
                  <h2 className="font-display text-2xl font-extrabold">What you need</h2>
                </div>
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    A published listing on The Hytale Server List. If you are not listed yet, start
                    with the{" "}
                    <Link href="/your-server" className="font-bold text-primary hover:underline">
                      Get listed
                    </Link>{" "}
                    page.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    A Votifier-compatible listener mod on your Hytale server, such as HyVotifier or an
                    HSL_Votifier-style mod.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    A public hostname or IP that resolves to the machine running the listener, and a
                    TCP port of 1024 or higher, separate from your Hytale game port (UDP 5520 by
                    default). The Votifier listener uses TCP 8192 by default. The site rejects ports
                    below 1024 and any hostname that resolves to a loopback, private, link-local,
                    CGNAT, multicast, unspecified or reserved address. Do not point Votifier at the
                    game port.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    The Votifier TCP port open in your host panel, firewall and any NAT or port
                    forwarding so the site can reach it from the internet. If your host supports
                    source-IP allow-listing, restrict the port to the site&apos;s outbound IP.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Your listener publicly reachable on that TCP port. The site sends each push from
                    its own server to your listener; if your host or network blocks incoming
                    connections, votes cannot be delivered and the HTTP pull/claim API is the
                    alternative.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>
                    Your reward command configured in the listener mod (for example a crate key,
                    currency or perk). Reward commands are mod-specific; see your mod&apos;s
                    documentation.
                  </span>
                </li>
              </ul>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Server className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 1</p>
                  <h2 className="font-display text-2xl font-extrabold">Configure Votifier in your server</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                Install a Votifier-compatible listener mod on your Hytale server, such as HyVotifier or
                an HSL_Votifier-style mod, or any listener that speaks Votifier v2 or v1. The mod opens
                a TCP listener on port{" "}
                <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-xs">8192</code>{" "}
                by default and runs your reward command when a valid vote arrives. Configure the reward
                command in the mod; commands are mod-specific.
              </p>

              <div className="mt-5 rounded-2xl border border-base-content/10 bg-base-200/50 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">Service name (read-only)</p>
                  <span className="badge badge-primary badge-sm font-bold">V2 key</span>
                </div>
                <code className="mt-1.5 block break-all font-mono text-sm font-bold text-primary">The Hytale Server List</code>
                <p className="mt-1.5 text-xs leading-relaxed text-base-content/55">
                  Keep the service name exactly as shown. It is the token key in V2 listener configs
                  and the service name in V1 vote packets.
                </p>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-2xl border border-success/30 bg-success/8 p-4">
                  <p className="flex items-center gap-2 text-sm font-extrabold">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    V2 — token + HMAC (recommended)
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-base-content/65">
                    Use V2 when your listener supports it. The token is 16–512 printable ASCII
                    characters with no spaces; click <b>Generate</b> in Manage servers → Edit listing →{" "}
                    <b>Votifier vote push</b>, or paste one you choose. Add the same token to your
                    listener config under the key{" "}
                    <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">The Hytale Server List</code>.
                    The token is stored privately on the site and is not sent over the wire; it keys
                    the HMAC-SHA256 signature over the challenge-bound vote payload.
                  </p>
                  <p className="mt-3 text-[11px] font-extrabold uppercase tracking-wider text-base-content/50">HSL_Votifier / HyVotifier config.json example</p>
                  <pre className="thin-scroll mt-2 overflow-x-auto rounded-2xl border border-white/8 bg-[#0c1428] p-4 text-xs leading-relaxed text-slate-200">
                    <code>{`{ "Tokens": { "The Hytale Server List": "<token>" } }`}</code>
                  </pre>
                  <p className="mt-2 text-[11px] leading-relaxed text-base-content/50">
                    This JSON shape is the <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">config.json</code>{" "}
                    format for HSL_Votifier and HyVotifier. Other Votifier-compatible listeners use
                    their own config layout; check your mod&apos;s documentation.
                  </p>
                </div>

                <div className="rounded-2xl border border-base-content/10 bg-base-200/40 p-4">
                  <p className="flex items-center gap-2 text-sm font-extrabold">
                    <KeyRound className="h-4 w-4 shrink-0 text-base-content/60" aria-hidden="true" />
                    V1 — legacy RSA
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-base-content/65">
                    Choose V1 only if your listener does not support V2. In Manage servers → Edit
                    listing → <b>Votifier vote push</b>, choose protocol <b>V1</b> and paste the full
                    contents of your listener mod&apos;s{" "}
                    <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">mods/HSL_Votifier/rsa/public.key</code>{" "}
                    file into the <b>V1 RSA public key</b> field. PEM or bare base64 is accepted; the
                    key must be RSA 2048-bit or stronger. Never share a private key.
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-base-content/60">
                    V1 encrypts a newline-delimited{" "}
                    <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">VOTE</code>{" "}
                    packet with RSA PKCS#1 v1.5 and sends it to the listener. There is no token, no
                    challenge and no acknowledgement, so the site can only report best-effort delivery
                    after the packet is written. V1 is less secure and less verifiable; use V2 whenever
                    your listener supports it.
                  </p>
                </div>
              </div>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Settings2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 2</p>
                  <h2 className="font-display text-2xl font-extrabold">Connect your server to The Hytale Server List</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                Once your listing is live —{" "}
                <Link href="/your-server" className="font-bold text-primary hover:underline">
                  add it yourself from the List Your Server page
                </Link>{" "}
                — sign in and open{" "}
                <Link href="/manage/servers" className="font-bold text-primary hover:underline">
                  Manage servers
                </Link>
                , choose your server and click <b>Edit</b>. In the <b>Votifier vote push</b> section:
              </p>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">1</span>
                  <span>
                    Confirm the server is listed and published, then open{" "}
                    <Link href="/manage/servers" className="font-bold text-primary hover:underline">
                      Manage servers
                    </Link>{" "}
                    → <b>Edit</b> next to your server.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">2</span>
                  <span>
                    Enable <b>Votifier vote push</b>, choose <b>V2</b> (recommended) or <b>V1</b>{" "}
                    (legacy), enter the listener&apos;s public hostname or IP and TCP port (default
                    8192), and add the V2 token or V1 RSA public key.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">3</span>
                  <span>
                    Save the listing. After the next vote, the Votifier section shows the last delivery
                    status (ok or error), timestamp and any error message. Leave Votifier vote push
                    disabled if the server uses the pull/claim API instead.
                  </span>
                </li>
              </ol>
            </section>

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <ListChecks className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Step 3</p>
                  <h2 className="font-display text-2xl font-extrabold">Test vote delivery</h2>
                </div>
              </div>
              <ul className="space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "Open your server's vote page on this site, enter a test Hytale username and submit. The monthly vote count should increase immediately; push delivery happens after the vote is recorded and never blocks or fails the vote.",
                  "Open Manage servers → Edit listing. The Votifier vote push section shows the last delivery status (ok or error), timestamp and any error message.",
                  "Check your listener mod's logs and confirm the reward command ran. With V2, status ok means the listener acknowledged the signed packet; with V1 there is no acknowledgement, so only a completed write is reported.",
                  "Repeat the vote from the same network — it should be rejected by the 24-hour cooldown.",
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
                  <p className="eyebrow mb-0.5">Common problems</p>
                  <h2 className="font-display text-2xl font-extrabold">Troubleshooting</h2>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  {
                    q: "The last delivery status says error / connection refused or timed out",
                    a: "Confirm the listener mod is running, the host resolves to the right machine, the port matches the mod's listener port (default 8192), and that the TCP port is open in your host firewall, panel and NAT. Pushes are single-attempt and not retried automatically, so cast another test vote after fixing the target.",
                  },
                  {
                    q: "The delivery error mentions a blocked or private target, or an invalid port",
                    a: "The site only sends to public IP addresses and ports 1024 or higher. A hostname that resolves to loopback, private, link-local, CGNAT, multicast, unspecified or reserved addresses is rejected. Use the server's public hostname or IP and a port such as 8192 — not the game port.",
                  },
                  {
                    q: "V2 vote is rejected / invalid signature / token mismatch",
                    a: "Make sure the token saved in Manage servers → Edit listing → Votifier vote push exactly matches the token configured for the key \"The Hytale Server List\" in your listener, including case and punctuation. Copy or regenerate the token in Manage servers, paste it into your listener config under the key \"The Hytale Server List\" and reload the mod. Check that the service name is exactly \"The Hytale Server List\".",
                  },
                  {
                    q: "V1 vote fails / invalid public key",
                    a: "Open Manage servers → Edit listing → Votifier vote push, choose V1 and paste the full contents of the listener's rsa/public.key file (PEM or bare base64) into the V1 RSA public key field. The key must be RSA 2048-bit or stronger; never share a private key. Make sure the listener is using the matching key pair. Remember V1 has no acknowledgement, so a successful status only means the encrypted packet was written to the socket.",
                  },
                  {
                    q: "The vote counted but the player did not get a reward",
                    a: "Open Manage servers → Edit listing and check the last delivery status and error in the Votifier vote push section, then check your listener mod's logs and reward command. Confirm the player typed the exact username they use in-game. With V2, status ok means the listener accepted the packet; a problem after that is inside the mod or reward command. With V1 there is no acknowledgement. Also make sure Votifier push and pull/claim are not both enabled for the same server.",
                  },
                  {
                    q: "Pull/claim API always returns 0",
                    a: "Confirm the API key belongs to the right server, the username matches what was typed on the vote page (case-insensitive), and the vote was cast within the last 24 hours. Monthly vote resets do not affect individual votes, which stay claimable for 24 hours. If you use Votifier push, you do not need to poll or claim at all.",
                  },
                  {
                    q: "What does the site store and send?",
                    a: "Votifier host, port, protocol and the token or public key are stored privately and are readable only by you, site administrators and trusted server-side code. When Votifier push is enabled, the site sends the voter's username, a network address (the voter's IP, or 127.0.0.1 as a placeholder when no trusted proxy address is available, as required by the Votifier protocol) and the vote timestamp to your listener. The site does not store the raw IP address in its vote records; votes are tracked with a one-way fingerprint, and delivery attempts are logged in an admin-only audit log.",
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

            <section className="surface rounded-3xl p-6 sm:p-8">
              <div className="mb-4 flex items-start gap-3">
                <span className="icon-tile shrink-0">
                  <Code2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="eyebrow mb-0.5">Reference</p>
                  <h2 className="font-display text-2xl font-extrabold">Advanced protocol details</h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-base-content/65">
                You do not need this section to set up vote rewards. It is useful if you are writing
                or debugging a Votifier-compatible listener.
              </p>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-base-content/68">
                <div>
                  <h3 className="font-display text-lg font-extrabold">Connection behaviour</h3>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        The site connects over TCP to your listener on the configured host and port.
                        The default timeout is 3 seconds. Each push is attempted once; there are no
                        automatic retries. Delivery runs after the vote response is sent, so a failed
                        push never blocks or invalidates the vote.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        Ports below 1024 are rejected, and every DNS answer for the hostname must be a
                        public address. Loopback, private, link-local, CGNAT, multicast, unspecified
                        and reserved ranges are blocked.
                      </span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold">V2 (token + HMAC-SHA256)</h3>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        The listener sends a greeting line:{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">VOTIFIER 2 &lt;challenge&gt;</code>.
                        The challenge is 1–128 printable ASCII characters.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        The site builds a JSON payload with{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">serviceName</code>,{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">username</code>,{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">address</code>,{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">timestamp</code>{" "}
                        (milliseconds since the Unix epoch) and{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">challenge</code>,
                        then signs the exact payload string with HMAC-SHA256 using the token and
                        Base64-encodes the digest. It sends{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{`{ "payload": "<payload JSON>", "signature": "<base64 HMAC>" }`}</code>{" "}
                        as a frame: a 2-byte big-endian magic{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">0x733a</code>,
                        a 2-byte big-endian message length, then the UTF-8 JSON message.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        The listener replies with a JSON acknowledgement such as{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{`{"status":"ok"}`}</code>{" "}
                        (a trailing newline is optional). Any other status, an invalid response, or a
                        connection that closes without a response is reported as an error.
                      </span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold">V1 (legacy RSA)</h3>
                  <ul className="mt-2 space-y-2">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        The public key must be RSA 2048-bit or stronger. PEM (SPKI or PKCS#1) and bare
                        base64 are accepted.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        The site encrypts a newline-delimited plaintext{" "}
                        <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">{`VOTE\\n<serviceName>\\n<username>\\n<address>\\n<timestamp>\\n`}</code>{" "}
                        (timestamp in milliseconds) with RSA PKCS#1 v1.5 padding and writes the
                        encrypted block to the listener.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>
                        V1 has no token, challenge or acknowledgement. A completed write is reported as
                        best-effort success; the site cannot confirm that the listener accepted or
                        processed the vote.
                      </span>
                    </li>
                  </ul>
                </div>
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
                  "V2 token or V1 RSA public key saved in Manage servers",
                  "Service name is exactly The Hytale Server List",
                  "Test vote delivered; Manage servers shows last status ok",
                  "Only one reward path chosen (push or pull/claim)",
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
                <Link href="/blog/7/best-hytale-servers-this-week-most-voted" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <Vote className="h-4 w-4" aria-hidden="true" /> Most-voted servers this week
                </Link>
              </div>
            </div>
            <div className="surface rounded-3xl bg-gradient-to-br from-primary/15 via-base-100 to-[var(--brand-gold)]/10 p-5">
              <p className="eyebrow mb-1.5">Good to know</p>
              <h2 className="font-display text-lg font-extrabold">Rewards are optional</h2>
              <p className="mt-2 text-xs leading-relaxed text-base-content/65">
                You do not have to offer rewards. Many servers simply ask players to vote to help the
                listing grow.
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
