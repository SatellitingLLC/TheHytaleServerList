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
import { PageHero } from "@/components/ui";
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Hytale Server Hosting Guide",
  description:
    "Thinking about hosting your own Hytale server? A practical guide to hardware, software, mods, backups, security and choosing a host — plus how to get listed.",
};

const CONSIDERATIONS = [
  {
    icon: Cpu,
    title: "Hardware & player slots",
    text: "Start with enough CPU headroom for peak hours and the mods you plan to run. Player count and heavy custom content matter more than the advertised slot number.",
  },
  {
    icon: Globe2,
    title: "Location & latency",
    text: "Choose a datacentre close to your core community. A server in Frankfurt will feel very different to a player in Sydney, regardless of how powerful the machine is.",
  },
  {
    icon: Wrench,
    title: "Mods & updates",
    text: "Hytale patches arrive often. Pick a host that lets you update the server and your mods quickly, and keep a staging copy to test updates before going live.",
  },
  {
    icon: DatabaseBackup,
    title: "Backups & recovery",
    text: "Automate off-site backups and test restoring them. A good backup you have never restored is only a hope, not a plan.",
  },
  {
    icon: ShieldCheck,
    title: "Security & moderation",
    text: "Use strong credentials, keep your API keys private, limit admin access to people you trust and write clear rules before you need to enforce them.",
  },
  {
    icon: HeartHandshake,
    title: "Community & support",
    text: "The best servers are remembered for their people. Set up a Discord, welcome newcomers personally and ask for feedback regularly.",
  },
];

export default function HostingPage() {
  return (
    <>
      <PageHero
        eyebrow="Launch your own world"
        title="Hytale Server Hosting Guide"
        description="Everything you need to think about before opening your Hytale server to players — from hardware and location to mods, backups and building a community. No technical skills required to get started, just a clear plan."
        crumbs={[{ label: "Home", href: "/" }, { label: "Server Hosting" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Server className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Ready when you are</p>
              <p className="mt-0.5 text-xs text-base-content/55">Free listing once your world is live</p>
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
                Two valid ways to bring Orbis online
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                A managed game host handles the operating system, updates and uptime monitoring for you —
                ideal if you want to focus on your community. Self-hosting on your own machine or VPS gives
                you maximum control and can be cheaper at small scale, but you are responsible for
                maintenance, DDoS protection and backups.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                We do not sell hosting ourselves. We are always happy to talk to reputable hosting providers
                who want to support the Hytale community.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/your-server" className="btn btn-primary rounded-xl gap-2 font-bold">
                  List your server <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href={`mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Hytale hosting partnership enquiry")}`} className="btn btn-outline rounded-xl gap-2 font-bold">
                  <Mail className="h-4 w-4" aria-hidden="true" /> Partner with us
                </a>
              </div>
            </div>

            <div className="surface-soft rounded-3xl p-5">
              <p className="eyebrow mb-2.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Launch checklist
              </p>
              <ul className="space-y-2.5 text-sm text-base-content/72">
                {[
                  "Decide on a theme, rules and target audience",
                  "Pick a host or machine in your players' region",
                  "Install Hytale server files and configure slots",
                  "Set up your Discord and link it on your listing",
                  "Create a backup schedule before inviting anyone",
                  "Submit your server to the directory",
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

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <section className="surface rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2">What a good host offers</p>
              <h2 className="font-display text-2xl font-extrabold">Questions to ask before you buy</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                {[
                  "Is Hytale officially supported, or do you have to upload server files manually?",
                  "Where are the datacentres, and can you choose the region at checkout?",
                  "How many CPU threads and how much RAM does your plan actually get?",
                  "Are automated backups included, and how easy is restoring one?",
                  "How fast is support when the server is down at peak time?",
                  "Is there a trial period so you can test latency before paying?",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>

            <section className="cta-band rounded-3xl p-6 sm:p-8">
              <p className="eyebrow mb-2 !text-[var(--brand-gold-soft)]">Hosting partners</p>
              <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                We are building our hosting partner programme
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                We only recommend hosting partners we have actually spoken to and vetted for Hytale support.
                If you run a game hosting company and want to offer our community a trial or discount, get in
                touch — we would love to hear from you.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={`mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Hytale hosting partnership enquiry")}`} className="btn rounded-xl border-0 bg-[var(--brand-gold)] font-bold text-[#2a1a05] hover:bg-[var(--brand-gold-soft)]">
                  <Mail className="h-4 w-4" aria-hidden="true" /> Contact the team
                </a>
                <Link href="/partners" className="btn btn-outline rounded-xl border-white/25 font-bold text-white hover:border-white hover:bg-white/10">
                  See our partners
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
                  Browse the directory to see how other communities present themselves, then send us your
                  details. Our admin team reviews every listing and will help you put your best foot forward.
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
