import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe2,
  Image as ImageIcon,
  KeyRound,
  LockKeyhole,
  Mail,
  MessageSquareText,
  Server,
  ShieldCheck,
  Sparkles,
  Vote,
} from "lucide-react";
import { BrandLogo } from "@/components/logo";
import { PageHero, SectionHeading } from "@/components/ui";
import { getSession } from "@/lib/auth";
import { SITE_EMAIL, SUBMISSIONS_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "List Your Hytale Server",
  description:
    "Submit your Hytale server to The Hytale Server List. Email your details for admin review; listings include voting, reviews and optional vote rewards.",
};

const REQUIREMENTS = [
  "An active Hytale server with a valid hostname or IP address (and port if needed)",
  "Server name, short tagline and a description of what your server offers",
  "A wide banner (displayed at 468×60 on listings) and a square icon",
  "Your Hytale version, country/region and the gamemodes or features you offer",
  "Optional links: website, Discord, YouTube, X / Twitter and a gameplay video",
];

const STEPS = [
  { n: "01", title: "Send us your details", text: `Email ${SUBMISSIONS_EMAIL} with your server name, address, tagline, description, tags, version, region and artwork. The email link above opens a pre-filled message with the fields we need.`, icon: Mail },
  { n: "02", title: "Admin review", text: "Our admin team checks that the server is online, that the details are accurate and that the artwork is suitable for the directory.", icon: ShieldCheck },
  { n: "03", title: "Listing goes live", text: "We publish your listing, and players can then vote, leave reviews and save it to their favourites. If you want vote rewards, pick one path: native Votifier push (V2 token or V1 RSA public key, configured by the admin team in Admin → Servers) or the optional HTTP pull/claim API with a server API key. Do not use both for the same server.", icon: Sparkles },
];

export default async function YourServerPage() {
  const session = await getSession();
  const mailto = `mailto:${SUBMISSIONS_EMAIL}?subject=${encodeURIComponent("Hytale server listing request")}&body=${encodeURIComponent(
    "Server name:\nServer address (IP:port):\nHytale version:\nCountry:\nTagline:\nDescription:\nGamemodes / tags:\nBanner image link:\nIcon image link:\nWebsite / Discord:\n",
  )}`;

  return (
    <>
      <PageHero
        eyebrow="For server owners"
        title="Get your Hytale server listed"
        description="Send us your server details and our admin team will review them before publishing. Listings are free and include a page for your server where players can vote, leave reviews and find your address."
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
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Submit your server for review</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Email us the details below and the admin team will review your server, usually within
                a couple of days. Listing is free, and there is no paid queue.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={mailto} className="btn btn-primary rounded-xl gap-2 font-bold">
                  <Mail className="h-4 w-4" aria-hidden="true" /> Email {SUBMISSIONS_EMAIL}
                </a>
                {session?.isAdmin ? (
                  <Link href="/admin/servers/new" className="btn btn-secondary rounded-xl gap-2 font-bold">
                    Open server manager <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : session ? (
                  <Link href="/account" className="btn btn-outline rounded-xl gap-2 font-bold">
                    View my account
                  </Link>
                ) : (
                  <Link href="/login?next=/admin/servers/new" className="btn btn-outline rounded-xl gap-2 font-bold">
                    <LockKeyhole className="h-4 w-4" aria-hidden="true" /> Admin sign in
                  </Link>
                )}
              </div>
              <ul className="mt-6 space-y-2.5 text-sm">
                {[
                  "Free listing; monthly rankings come from player votes, not payment",
                  "Dedicated page with banner, icon, description, FAQ and social links",
                  "Player reviews and favourites, plus monthly and all-time vote counts",
                  "Native Votifier vote push (default): install a Votifier listener mod, open its TCP port (default 8192), then send the admin team your listener's host, port and a V2 token or V1 RSA public key",
                  "Optional HTTP pull/claim API key for hosts that cannot open a listener port or need reporting",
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
                  { icon: Vote, title: "Vote rewards", text: "Native Votifier push is the default: add a listener mod on your Hytale server and set up a V2 token or V1 RSA public key with the admin team. An optional HTTP pull/claim API is available for hosts that cannot open a listener port." },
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
                <b className="text-base-content">A note on accounts:</b> server management (adding, editing
                and removing listings) is handled by administrators. Player accounts can save favourites and
                write reviews, but cannot add or change server listings. Voting for servers does not require
                an account.
              </span>
            </p>
          </div>

          <div className="mt-14">
            <SectionHeading
              eyebrow="What happens next"
              title="From inbox to live listing in three steps"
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
              <h2 className="font-display text-2xl font-extrabold">What to include in your email</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                Include as much as you can in the first email so we can review your submission without
                going back and forth. You can attach banner and icon files to the email or upload them
                first and send links.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-base-content/55">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Typical review time: 1–2 business days
              </div>
              <div className="mt-4 text-xs text-base-content/55">
                Questions before submitting? Email{" "}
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
