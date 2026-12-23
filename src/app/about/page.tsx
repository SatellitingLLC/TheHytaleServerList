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
    "How The Hytale Server List works: why we built the directory, how server listings are managed, how player votes and rankings work, and how to contact the team.",
};

const VALUES = [
  {
    icon: MessageSquareText,
    title: "Reviews from registered players",
    text: "Signed-in players can leave one review per server. Reviews are public and tied to an account. Authors can delete their own reviews, and admins can remove any review that breaks the rules.",
  },
  {
    icon: BookOpen,
    title: "Articles from our team",
    text: "News, patch notes, guides, and community spotlights on the blog are written by The Hytale Server List team. Player accounts can't publish or edit articles.",
  },
  {
    icon: Heart,
    title: "Free to browse and list",
    text: "Browsing, voting, and standard server listings are free. Visitors don't hit a paywall, and server owners aren't required to pay to be listed.",
  },
  {
    icon: ShieldCheck,
    title: "Corrections and removals",
    text: "If a server stays offline, misrepresents its features, or breaks the rules, we can edit, unpublish, or remove the listing. Email us if you spot a mistake.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Why we built The Hytale Server List"
        description="We built The Hytale Server List so players can browse Hytale communities, compare server details, and find somewhere to play without searching through dozens of unrelated websites. Server owners add and manage their own listing content, while site admins can step in when one breaks the rules. Rankings are based on player votes, and any sponsored placements are clearly identified."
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
                Finding a working server took too much searching
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                <p>
                  Hytale launched into Early Access with a wave of community servers: survival worlds,
                  MMORPG projects, anarchy maps, roleplay settlements, and everything in between.
                  Finding the good ones was harder than it should be. Listings were often stale, paid
                  placements were sometimes disguised as rankings, and players had no easy way to tell
                  which communities were still active.
                </p>
                <p>
                  We built The Hytale Server List to fix that. We&apos;re a small, independent team.
                  Server owners add and manage their own listing content, and we step in to edit or remove
                  ones that break the rules instead of scraping other sites. We list fewer servers
                  than some directories, but listings come from real accounts and can be updated when
                  details change.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link href="/servers" className="btn btn-primary rounded-xl gap-2 font-bold">
                  <Compass className="h-4 w-4" aria-hidden="true" /> Browse servers
                </Link>
                <Link href="/your-server" className="btn btn-outline rounded-xl gap-2 font-bold">
                  <Users className="h-4 w-4" aria-hidden="true" /> List your server
                </Link>
              </div>
            </div>

            <div className="space-y-4">
              {[
                {
                  icon: Vote,
                  title: "How rankings work",
                  text: "The default order is based on monthly votes, and ties fall back to all-time votes. You can also sort by rating, players online, all-time votes, newest, or recently updated. Monthly vote totals reset at 00:00 UTC on the first of each month; all-time votes remain.",
                },
                {
                  icon: ShieldCheck,
                  title: "How listings are managed",
                  text: "Server owners add and manage their own listings from Manage servers — description, tags, uploaded banner and icon images, links, FAQ entries, and Votifier/API key settings — and new listings go live immediately. Version, status, player counts, maximum players and uptime are maintained by the site, not edited by owners; they are currently set by the site team as listing snapshots rather than live server queries, and automated querying is planned for later. Site administrators can edit, unpublish, or remove listings that break the rules.",
                },
                {
                  icon: Scale,
                  title: "Sponsored placements",
                  text: "We may offer clearly labelled sponsored or featured placements to help cover hosting costs. Paid placements carry a visible badge and don't affect the monthly vote ranking.",
                },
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
              eyebrow="What to expect"
              title="How the directory is run"
              description="A few details about reviews, articles, access, and what happens when a listing needs to change."
              align="center"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Contact the team</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65">
                Want to list your server? Add it yourself from the{" "}
                <Link href="/your-server" className="font-bold text-primary hover:underline">
                  List Your Server page
                </Link>
                . For corrections, security issues, or partnerships, email us.
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${SUBMISSIONS_EMAIL}`}
                  title="Listing corrections"
                  className="btn btn-primary rounded-xl gap-2 font-bold"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" /> {SUBMISSIONS_EMAIL}
                </a>
                <a
                  href={`mailto:${SITE_EMAIL}`}
                  title="General enquiries"
                  className="btn btn-outline rounded-xl gap-2 font-bold"
                >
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
