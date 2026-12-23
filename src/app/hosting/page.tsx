import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  DatabaseBackup,
  Globe2,
  HeartHandshake,
  Mail,
  MessageSquareText,
  Server,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PageHero, SectionHeading } from "@/components/ui";
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Hytale Server Hosting Guide",
  description:
    "Thinking about hosting your own Hytale server? A practical guide to hardware, software, mods, backups, security and choosing a host — plus how to get listed.",
};

const SERVER_MANUAL_URL =
  "https://support.hytale.com/hc/en-us/articles/45326769420827-Hytale-Server-Manual";

function manualLink(label: string) {
  return (
    <a
      href={SERVER_MANUAL_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold text-primary hover:underline"
    >
      {label}
    </a>
  );
}

const CONSIDERATIONS = [
  {
    icon: Cpu,
    title: "CPU and RAM",
    text: (
      <>
        Hytale&apos;s {manualLink("official server manual")} lists a minimum of 4 GB of memory and
        Java 25 to run a dedicated server, but that is a starting point, not a sizing guide. CPU load
        grows with player and entity counts, while RAM use grows with view distance and the amount of
        world loaded at once. Mods add overhead on top. Check real usage once players are on and
        resize if you need to.
      </>
    ),
  },
  {
    icon: Globe2,
    title: "Location and latency",
    text: "Pick a datacentre close to where most of your players live. A server in Frankfurt will feel very different to a player in Sydney, regardless of how powerful the machine is. If your community is spread across regions, choose a compromise location and test latency with a few players before you commit.",
  },
  {
    icon: Wrench,
    title: "Mods and updates",
    text: "Hytale updates often, and right now clients and servers must be on the same protocol version to connect. A server that is slow to update is one players cannot join. Pick a host or setup that lets you update the server and your mods quickly, and test mod updates on a staging copy before pushing them live.",
  },
  {
    icon: DatabaseBackup,
    title: "Backups and recovery",
    text: "The Hytale server includes scheduled backups (every 30 minutes by default), but backups stored only on the server machine disappear with it. Keep copies off-site, decide how much progress you can afford to lose, and restore a backup once before you rely on it.",
  },
  {
    icon: ShieldCheck,
    title: "Security and DDoS protection",
    text: "Use strong credentials, keep API keys and server auth files private, and limit admin access to people you trust. Hytale runs over UDP (QUIC), which is a common target for DDoS attacks. Many managed hosts include DDoS filtering; if you self-host, check whether your connection or VPS provider does before you open the port.",
  },
  {
    icon: HeartHandshake,
    title: "Community and moderation",
    text: "Write your rules before you need to enforce them, and choose moderators you trust. A Discord server where players can get help and hear about updates goes a long way. Ask for feedback regularly and act on the useful parts.",
  },
];

const SETUP_STEPS = [
  {
    n: "01",
    title: "Install Java and the server files",
    text: (
      <>
        Hytale&apos;s dedicated server needs Java 25 and at least 4 GB of memory. Managed hosts
        usually handle this in their panel. On a VPS or your own machine, install Java 25 (the{" "}
        {manualLink("official manual")} recommends Adoptium Temurin) and get the server files with
        the Hytale Downloader CLI or by copying the Server folder and Assets.zip from your launcher
        installation.
      </>
    ),
  },
  {
    n: "02",
    title: "Open the right port",
    text: "Hytale uses QUIC over UDP, with port 5520 as the default. Allow UDP 5520 in your firewall and, if you are behind a router, forward that UDP port to the server machine. Forwarding TCP as well does nothing for Hytale. You can change the port with the --bind argument (for example, --bind 3500) if you run several servers on one machine.",
  },
  {
    n: "03",
    title: "Authenticate the server",
    text: "A new server has to be authenticated before players can connect. Run /auth login device in the server console, open the link it prints and enter the code shown. On a managed host, check its documentation for how to run the command from the server console.",
  },
  {
    n: "04",
    title: "Set slots and view distance",
    text: (
      <>
        Set player slots and view distance for the hardware you have. Hytale&apos;s{" "}
        {manualLink("official manual")} recommends keeping the maximum view distance at 12 chunks
        (384 blocks), because view distance is the main driver of RAM use. Lower it if memory is
        tight, and raise it only after checking how the server handles it.
      </>
    ),
  },
  {
    n: "05",
    title: "Test before you open",
    text: "Join the server yourself from another network if you can, then invite a few players to test latency and performance at the same time. Check that backups are running and that you know how to restore one. Once that works, add your listing from the List Your Server page.",
  },
];

export default function HostingPage() {
  return (
    <>
      <PageHero
        eyebrow="For server owners"
        title="Hytale Server Hosting Guide"
        description="Running a Hytale server involves real technical decisions. This guide walks through the main ones: managed hosting versus self-hosting, CPU and RAM sizing, server location, updates, backups, DDoS protection and what to check before paying a provider."
        crumbs={[{ label: "Home", href: "/" }, { label: "Server Hosting" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Server className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Running a server?</p>
              <p className="mt-0.5 text-xs text-base-content/55">Add it to the directory when it is live</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="surface-strong grid gap-6 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <p className="eyebrow mb-2">Hosted or self-hosted?</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Two ways to run a Hytale server
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                A managed game host runs the server for you. What that includes varies by provider and
                plan: some handle the operating system, Java runtime, server updates, backups, DDoS
                filtering and support through a control panel, while cheaper plans may only give you the
                hardware and an SSH login. Read the plan details before assuming something is included.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Self-hosting on your own machine or a VPS gives you full control and can be cheaper when
                only a few people play. You are also responsible for the operating system, Java updates,
                firewall rules, backups, DDoS protection and anything that breaks at a bad time. Either
                route works; pick the one that matches how much you want to manage yourself.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                We do not sell hosting and we do not have a list of recommended hosts. If your server
                is already running, you can{" "}
                <Link href="/your-server" className="font-bold text-primary hover:underline">list it in the directory</Link>.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/your-server" className="btn btn-primary rounded-xl gap-2 font-bold">
                  List your server <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/partners" className="btn btn-outline rounded-xl gap-2 font-bold">
                  <HeartHandshake className="h-4 w-4" aria-hidden="true" /> Hosting partnerships
                </Link>
              </div>
            </div>

            <div className="surface-soft rounded-3xl p-5">
              <p className="eyebrow mb-2.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Launch checklist
              </p>
              <ul className="space-y-2.5 text-sm text-base-content/72">
                {[
                  "Decide what you are running: survival, minigames, modded or something else, plus your rules and audience",
                  "Choose managed hosting or self-hosting, and pick a region close to your players",
                  "Get the server running: Java 25, server files, UDP port 5520 and authentication",
                  "Set up automatic backups and restore one before you invite anyone",
                  "Open a Discord or community hub and add the link to your listing",
                  "Add your server to the directory yourself",
                  "Ask your first players to vote and review",
                ].map((item, index) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-extrabold text-primary">{index + 1}</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CONSIDERATIONS.map((item) => (
              <div key={item.title} className="surface card-lift rounded-3xl p-6">
                <span className="icon-tile mb-4 h-12 w-12 rounded-2xl">
                  <item.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="font-display text-xl font-extrabold">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-base-content/65">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14">
            <SectionHeading
              eyebrow="The technical part"
              title="Setting up a Hytale server"
              description={
                <>
                  The exact commands depend on your host and whether you use an installer, but the
                  order of work is usually the same. Hytale&apos;s{" "}
                  {manualLink("official server manual")} has the full reference if you get stuck.
                </>
              }
            />
            <div className="surface rounded-3xl p-6 sm:p-8">
              <ol className="space-y-6">
                {SETUP_STEPS.map((step) => (
                  <li key={step.n} className="flex gap-4 sm:gap-5">
                    <span className="step-number shrink-0">{step.n}</span>
                    <div>
                      <h3 className="font-display text-lg font-extrabold">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-base-content/65">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <section className="surface rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">What a good host offers</p>
              <h2 className="font-display text-2xl font-extrabold">Questions to ask before you buy</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "Does the plan include a Hytale installer and prompt updates when Hytale patches, or do you upload server files and manage Java 25 yourself?",
                  "Where are the datacentres, and can you choose the region at checkout?",
                  "How many CPU threads and how much RAM does the plan include, and can you upgrade later without migrating?",
                  "Are backups included, how often do they run, where are they stored, and how do you restore one?",
                  "Is DDoS protection included for UDP traffic?",
                  "How fast is support when the server is down at peak time, and is there a trial or short billing period so you can test latency before paying?",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="cta-band rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2 !text-[var(--brand-gold-soft)]">For hosting providers</p>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Run a hosting company?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                If you run a hosting provider and want to work with The Hytale Server List on
                resources or a clearly labelled placement, read our partners page or email the team
                with what you have in mind.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={`mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Partnership enquiry")}`} className="btn rounded-xl border-0 bg-[var(--brand-gold)] font-bold text-[#2a1a05] hover:bg-[var(--brand-gold-soft)]">
                  <Mail className="h-4 w-4" aria-hidden="true" /> Contact the team
                </a>
                <Link href="/partners" className="btn btn-outline rounded-xl border-white/25 font-bold text-white hover:border-white hover:bg-white/10">
                  Read about partnerships
                </Link>
              </div>
            </section>
          </div>

          <div className="surface-soft mt-6 flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="flex items-start gap-3">
              <span className="icon-tile shrink-0">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold">Server is live? Get it listed.</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/65">
                  Listings are free and self-service. Browse the directory to see how other communities
                  present themselves, then add your server yourself: address, description (up to 5,000
                  words, Markdown supported), up to 5 tags, uploaded banner and icon images, and an FAQ
                  built from the site&apos;s question bank. Your URL slug is generated automatically,
                  and version, status, player counts, max players and uptime are maintained by the site.
                  It goes live immediately and you can edit it at any time.
                </p>
              </div>
            </div>
            <Link href="/your-server" className="btn btn-primary btn-sm shrink-0 rounded-xl gap-2 font-bold">
              Add your server <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
