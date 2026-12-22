import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Heart,
  Mail,
  MessageSquareText,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import { PageHero, SectionHeading } from "@/components/ui";
import { SITE_EMAIL, SUBMISSIONS_EMAIL } from "@/lib/constants";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "The Hytale Server List is an independent, admin-curated directory for Hytale multiplayer servers. Learn how rankings work, our editorial standards and how to contact the team.",
};

const VALUES = [
  {
    icon: Scale,
    title: "Players decide the ranking",
    text: "The main directory is ordered by votes cast by real players during the current month — never by who pays the most. A scheduled job resets monthly vote totals at 00:00 UTC on the first of each month while all-time votes remain. Sponsored placements are always labelled and never change the organic order.",
  },
  {
    icon: ShieldCheck,
    title: "Curated, not scraped",
    text: "Our admin team reviews and publishes every listing and article. We would rather have 30 accurate, useful listings than 3,000 auto-generated ones with broken addresses.",
  },
  {
    icon: MessageSquareText,
    title: "Honest player feedback",
    text: "Signed-in players can leave one review per server. Reviews are public, tied to accounts and can be removed by their author or by admins if they break the rules.",
  },
  {
    icon: BookOpen,
    title: "Admin-authored journalism",
    text: "Patch breakdowns, guides and community stories are written exclusively by our admin team. Player accounts cannot publish or edit blog posts.",
  },
  {
    icon: Heart,
    title: "Free for everyone",
    text: "Browsing, voting and listing are free. Server owners do not pay for placement and players never hit a paywall on the directory.",
  },
  {
    icon: Sparkles,
    title: "Built with care",
    text: "From the media kit to the theme picker, the site is designed to feel like part of the Hytale universe — distinctive, readable and fast on any device.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About the list"
        title="Built by players, for the Hytale community"
        description="The Hytale Server List is an independent directory that helps players discover multiplayer worlds worth their time — and helps great communities get found. Here is how we work and what we believe."
        crumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <LogoMark size={54} />
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Independent &amp; fan-run</p>
              <p className="mt-0.5 text-xs text-base-content/55">Not affiliated with Hypixel Studios</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div className="surface-strong rounded-[2rem] p-6 sm:p-8">
              <p className="eyebrow mb-2">Our story</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                A directory should feel like a compass, not a casino
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                <p>
                  Hytale launched into Early Access with a wave of community servers — survival worlds,
                  MMORPG projects, anarchy maps, roleplay settlements and everything in between. Finding
                  the good ones was harder than it should be. Too many listings were stale, paid placements
                  were disguised as rankings, and players had no easy way to tell which communities were
                  actually alive.
                </p>
                <p>
                  We built The Hytale Server List to fix that. Every listing is reviewed by a human. Every
                  ranking is powered by player votes and resets monthly so new worlds can compete. Every
                  review comes from a signed-in account. And every article is written by our admin team,
                  not published by anyone who wants a backlink.
                </p>
                <p>
                  The result is a smaller but more useful directory: fewer broken IPs, more honest signals
                  and a design that celebrates the worlds people have poured their time into.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/servers" className="btn btn-primary rounded-xl gap-2 font-bold">
                  <Compass className="h-4 w-4" aria-hidden="true" /> Explore the directory
                </Link>
                <Link href="/your-server" className="btn btn-outline rounded-xl gap-2 font-bold">
                  <Users className="h-4 w-4" aria-hidden="true" /> List your server
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { icon: Vote, title: "How rankings work", text: "The default order is monthly votes. Ties fall back to all-time votes. You can also sort by rating, listed player snapshots, all-time votes, newest or recently updated. Monthly totals reset by scheduled job at 00:00 UTC on the first of each calendar month; all-time votes remain." },
                { icon: ShieldCheck, title: "How listings are managed", text: "Adding, editing and removing server listings is restricted to site administrators. Listing details such as status, player counts, version and uptime are admin-maintained snapshots from listing updates — not automated live server pings or query-plugin checks. Player accounts can vote, save favourites and write reviews, but cannot modify server pages, the blog or the media library." },
                { icon: Scale, title: "Sponsored placements", text: "We may offer clearly labelled sponsored or featured placements to support hosting costs. Sponsored listings carry a visible badge and do not affect the organic monthly vote ranking." },
              ].map((item) => (
                <div key={item.title} className="surface flex items-start gap-4 rounded-2xl p-5">
                  <span className="icon-tile shrink-0">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-extrabold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-base-content/65">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <SectionHeading
              eyebrow="What we stand for"
              title="Principles behind every page"
              description="These are the rules we hold ourselves to when curating the list, moderating reviews and writing articles."
              align="center"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {VALUES.map((value) => (
                <div key={value.title} className="surface card-lift rounded-3xl p-6">
                  <span className="icon-tile mb-4 h-12 w-12 rounded-2xl">
                    <value.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-extrabold">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">{value.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-strong mt-16 grid gap-6 rounded-[2rem] p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="eyebrow mb-2">Get in touch</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Talk to the admin team</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65">
                Want your server listed, spotted a mistake, found a security issue or interested in
                partnering with us? We read every email. For listing requests include your server name,
                address, version, country, tagline, tags and artwork links.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a href={`mailto:${SUBMISSIONS_EMAIL}`} className="btn btn-primary rounded-xl gap-2 font-bold">
                  <Mail className="h-4 w-4" aria-hidden="true" /> {SUBMISSIONS_EMAIL}
                </a>
                <a href={`mailto:${SITE_EMAIL}`} className="btn btn-outline rounded-xl gap-2 font-bold">
                  <Mail className="h-4 w-4" aria-hidden="true" /> {SITE_EMAIL}
                </a>
              </div>
            </div>
            <Link href="/help" className="btn btn-ghost rounded-xl gap-2 font-bold lg:flex-col lg:py-5">
              Help centre <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="surface-soft mt-6 rounded-3xl p-6 text-xs leading-relaxed text-base-content/55">
            <b className="text-base-content/75">Legal notice:</b> Hytale and associated Hytale images are
            copyright of Hypixel Studios. The Hytale Server List is not an official Hytale service and is
            not approved by or associated with Hypixel Studios. Server names, banners, icons and
            descriptions belong to their respective communities. Read our{" "}
            <Link href="/legal" className="font-bold text-primary hover:underline">Legal Notice</Link>,{" "}
            <Link href="/privacy" className="font-bold text-primary hover:underline">Privacy Policy</Link> and{" "}
            <Link href="/terms" className="font-bold text-primary hover:underline">Terms of Service</Link>.
          </div>
        </div>
      </section>
    </>
  );
}
