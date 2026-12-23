import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Globe2,
  Image as ImageIcon,
  KeyRound,
  LockKeyhole,
  MessageSquareText,
  Server,
  Sparkles,
  Vote,
} from "lucide-react";
import { BrandLogo } from "@/components/logo";
import { PageHero, SectionHeading } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "List Your Hytale Server",
  description:
    "Add your Hytale server to The Hytale Server List yourself. Listings are free, go live immediately, and can be edited or removed at any time.",
};

const REQUIREMENTS = [
  "An active Hytale server with a valid hostname or IP address (and port if needed)",
  "Server name, a short tagline and a description of up to 5,000 words (Markdown supported)",
  "Optional banner and icon images uploaded from your device (PNG, JPEG, WebP or GIF, up to 5 MB; banner shown at 468×60 on listings)",
  "Country/region and up to 5 gamemodes or feature tags",
  "Optional FAQ entries: choose questions from the site's question bank and write plain-text answers of up to 500 characters each (no Markdown)",
  "Optional links: website, Discord, YouTube, X / Twitter and a gameplay video",
  "Nothing to enter for the URL slug (generated automatically from the server name) or for version, status, player counts, max players and uptime — the site maintains those fields",
];

const STEPS = [
  {
    n: "01",
    title: "Sign in or create an account",
    text: "Your server listings are tied to your free account so only you can edit or remove them.",
    icon: LockKeyhole,
  },
  {
    n: "02",
    title: "Fill in your server details",
    text: "Enter your address, country, up to 5 tags, description and links. Upload a banner and icon if you have them, and build an FAQ from the site's question bank with plain-text answers of up to 500 characters. Your URL slug is generated from your server name automatically.",
    icon: Server,
  },
  {
    n: "03",
    title: "Your listing goes live",
    text: "Publish the form and your server appears in the directory immediately. Edit your listing content or remove it later from Manage servers. Version, status, player counts, max players and uptime are maintained by the site, not entered by owners. You can also configure Votifier vote push and copy your server API key from the edit page yourself.",
    icon: Sparkles,
  },
];

export default async function YourServerPage() {
  const session = await getSession();
  const addHref = session ? "/manage/servers/add" : "/login?next=/manage/servers/add";

  return (
    <>
      <PageHero
        eyebrow="For server owners"
        title="Get your Hytale server listed"
        description="Add your server to the directory yourself. Listings are free, go live immediately and include a page where players can vote, leave reviews and find your address."
        crumbs={[{ label: "Home", href: "/" }, { label: "Your Server" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <BrandLogo />
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="surface-strong relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
              <span className="icon-tile mb-5 h-12 w-12 rounded-2xl">
                <Server className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <p className="eyebrow mb-1.5">I already have a server</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Add your server yourself</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                No email and no review queue. Sign in, fill in the details and your listing is published right away.
                Listing is free.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href={addHref} className="btn btn-primary rounded-xl gap-2 font-bold">
                  {session ? "Add your server" : "Sign in to add your server"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {session ? (
                  <Link href="/manage/servers" className="btn btn-outline rounded-xl gap-2 font-bold">
                    Manage my servers
                  </Link>
                ) : (
                  <Link href="/register?next=/manage/servers/add" className="btn btn-outline rounded-xl gap-2 font-bold">
                    Create an account
                  </Link>
                )}
              </div>
              <ul className="mt-6 space-y-2.5 text-sm">
                {[
                  "Free listing; monthly rankings come from player votes, not payment",
                  "Published immediately — no manual approval step",
                  "Dedicated page with banner, icon, description, FAQ builder and social links",
                  "Player reviews and favourites, plus monthly and all-time vote counts",
                  "Edit or remove your listing at any time from Manage servers",
                  "Optional vote rewards: configure Votifier push or copy your API key yourself from the listing editor",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-base-content/72">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-base-content/55">
                Reward setup guide:{" "}
                <Link href="/votifier-setup" className="font-bold text-primary hover:underline">
                  Votifier &amp; vote rewards
                </Link>
                . Pick one reward path per server (Votifier push or pull/claim) to avoid double rewards.
              </p>
            </div>

            <div className="surface-strong relative overflow-hidden rounded-[2rem] p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[var(--brand-gold)]/12 blur-2xl" aria-hidden="true" />
              <span className="icon-tile mb-5 h-12 w-12 rounded-2xl">
                <Globe2 className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <p className="eyebrow mb-1.5">I don&apos;t have a server yet</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Start a Hytale server</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                New to hosting? Our guide to Hytale server hosting covers hardware, configuration,
                mods, backups and what to look for in a host.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link href="/hosting" className="btn btn-primary rounded-xl gap-2 font-bold">
                  Hosting guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/hytale" className="btn btn-outline rounded-xl gap-2 font-bold">
                  About Hytale
                </Link>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Vote, title: "Vote rewards", text: "Configure native Votifier push or copy your server API key for the optional HTTP pull/claim API from Manage servers." },
                  { icon: MessageSquareText, title: "Reviews", text: "Signed-in players can leave reviews and ratings on your listing." },
                  { icon: ImageIcon, title: "Media kit", text: "Use our banners, icons and wallpapers to promote your server." },
                  { icon: KeyRound, title: "Public API", text: "Optional pull/claim rewards and reporting: fetch voters, votes and server details programmatically." },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-base-content/10 bg-base-100/60 p-3.5">
                    <span className="mb-2 inline-flex text-primary">
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <p className="text-xs font-extrabold">{item.title}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-base-content/55">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="surface-soft mt-6 flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-base-content/65">
              <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>
                <b className="text-base-content">A note on accounts:</b> a free account lets you add and manage your
                own server listings, save favourites and write reviews. You can only edit or remove listings you
                added; voting does not require an account. Site admins can still edit, unpublish or remove any
                listing that breaks the rules.
              </span>
            </p>
          </div>

          <div className="mt-14">
            <SectionHeading
              eyebrow="What happens next"
              title="From sign-in to live listing in three steps"
              align="center"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.n} className="surface rounded-3xl p-6">
                  <div className="flex items-center justify-between">
                    <span className="step-number">{step.n}</span>
                    <span className="icon-tile">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-extrabold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface mt-6 grid gap-6 rounded-3xl p-6 sm:p-8 lg:grid-cols-[1fr_1fr]">
            <div>
              <p className="eyebrow mb-2">Checklist</p>
              <h2 className="font-display text-2xl font-extrabold">What you&apos;ll need</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                Have these ready before you start. You can leave optional fields blank and update them later.
                Version, status, player counts, max players and uptime are set by the site team for now;
                automated server querying is planned for later and is not live yet.
              </p>
              <div className="mt-4 text-xs text-base-content/55">
                Questions about listing or vote rewards? Email{" "}
                <a href={`mailto:${SITE_EMAIL}`} className="font-bold text-primary hover:underline">
                  {SITE_EMAIL}
                </a>
                .
              </div>
            </div>
            <ul className="space-y-2.5">
              {REQUIREMENTS.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-base-content/72">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
