import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Handshake,
  HeartHandshake,
  Image as ImageIcon,
  Mail,
  Sparkles,
  Star,
  Vote,
} from "lucide-react";
import { ServerMiniCard } from "@/components/server-cards";
import { PageHero, SectionHeading, ServerBanner, ServerIcon } from "@/components/ui";
import { getFeaturedServers } from "@/lib/data";
import { SITE_EMAIL } from "@/lib/constants";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Partners & Featured Communities",
  description:
    "Meet the featured communities on The Hytale Server List and learn how server owners, creators and hosting providers can work with us.",
};

const BENEFITS = [
  { icon: Star, title: "Editorial spotlight", text: "Standout communities can be selected by our admins for the community spotlight and featured badge." },
  { icon: ImageIcon, title: "Co-branded promotion", text: "We can help promote featured worlds with banners and social cards from our media kit." },
  { icon: Vote, title: "Voting & rewards support", text: "Get set up with the vote API and a walkthrough for rewarding your players." },
  { icon: BarChart3, title: "Listing check-ins", text: "Need to update artwork, version or tags? Our admin team keeps featured listings fresh." },
];

export default async function PartnersPage() {
  const featured = await getFeaturedServers(8);
  const spotlight = featured[0] ?? null;

  return (
    <>
      <PageHero
        eyebrow="Community spotlight"
        title="Partners & Featured Communities"
        description="Great Hytale communities deserve to be seen. Our featured programme highlights worlds our admin team believes are exceptional — and we are always open to collaborating with creators and hosting providers."
        crumbs={[{ label: "Home", href: "/" }, { label: "Partners" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Open to ideas</p>
              <p className="mt-0.5 text-xs text-base-content/55">Creators · Servers · Hosts</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          {spotlight && (
            <div className="surface-strong mb-10 overflow-hidden rounded-[2rem]">
              <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
                <Link href={`/server/${spotlight.slug}`} className="relative block min-h-[15rem] overflow-hidden lg:min-h-[19rem]">
                  <ServerBanner server={spotlight} className="absolute inset-0 h-full w-full" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="chip chip-glass absolute left-4 top-4">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" /> Featured community
                  </span>
                </Link>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <p className="eyebrow mb-2">In the spotlight</p>
                  <div className="flex items-center gap-3.5">
                    <ServerIcon server={spotlight} size={60} className="rounded-2xl" />
                    <div>
                      <Link href={`/server/${spotlight.slug}`}>
                        <h2 className="font-display text-2xl font-extrabold leading-tight hover:text-primary sm:text-3xl">{spotlight.name}</h2>
                      </Link>
                      <p className="mt-0.5 text-xs font-semibold text-base-content/50">
                        {spotlight.country_name} · Hytale {spotlight.version}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-base-content/68">{spotlight.tagline}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href={`/server/${spotlight.slug}`} className="btn btn-primary btn-sm rounded-xl gap-1.5 font-bold">
                      View {spotlight.name} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link href={`/server/${spotlight.slug}/vote`} className="btn btn-outline btn-sm rounded-xl font-bold">
                      Vote for them
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          <SectionHeading
            eyebrow="Admin picks"
            title="Featured worlds right now"
            description="These listings carry the Featured badge. The badge is editorial and never affects the monthly vote ranking — it simply means our team thinks the world is worth a closer look."
            href="/servers"
            linkLabel="Browse all servers"
          />

          {featured.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((server) => (
                <Link key={server.id} href={`/server/${server.slug}`} className="surface card-lift group flex flex-col overflow-hidden rounded-3xl">
                  <div className="relative h-36 overflow-hidden">
                    <ServerBanner server={server} className="absolute inset-0 h-full w-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="chip chip-glass absolute left-3 top-3 border-[var(--brand-gold)]/40 text-[var(--brand-gold-soft)]">★ Featured</span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="-mt-9 flex items-end gap-3">
                      <ServerIcon server={server} size={54} className="rounded-xl ring-4 ring-base-100" />
                      <div className="min-w-0 pb-0.5">
                        <h3 className="truncate font-display text-lg font-extrabold transition-colors group-hover:text-primary">{server.name}</h3>
                        <p className="text-[11px] text-base-content/50">{server.country_name} · {formatNumber(server.monthly_votes)} votes this month</p>
                      </div>
                    </div>
                    <p className="clamp-2 mt-2.5 text-sm leading-relaxed text-base-content/65">{server.tagline}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-primary">
                      Open listing <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="surface rounded-3xl p-10 text-center">
              <h3 className="font-display text-2xl font-bold">No featured communities yet</h3>
              <p className="mt-2 text-sm text-base-content/60">Administrators can mark listings as featured from the server manager.</p>
            </div>
          )}

          <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_22rem]">
            <section className="surface rounded-[2rem] p-6 sm:p-8">
              <p className="eyebrow mb-2">What we offer</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">A partnership built around real value</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                We are a small, independent team, so we only take on partnerships we can genuinely support.
                There are no contracts to sign and no fee to be featured. If your community or product is a
                great fit for Hytale players, we want to hear about it.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {BENEFITS.map((benefit) => (
                  <div key={benefit.title} className="surface-soft rounded-2xl p-4">
                    <span className="mb-2.5 inline-flex text-primary">
                      <benefit.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="font-display text-base font-extrabold">{benefit.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-base-content/60">{benefit.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <aside className="cta-band flex flex-col justify-between rounded-[2rem] p-6 sm:p-8">
              <div>
                <span className="icon-tile mb-4 border-white/15 bg-white/10 text-white">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="eyebrow mb-2 !text-[var(--brand-gold-soft)]">Work with us</p>
                <h2 className="font-display text-2xl font-extrabold text-white">Become a partner</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  Server owners, content creators and hosting providers are all welcome to reach out. Tell us
                  who you are, what you have built and what kind of collaboration you have in mind.
                </p>
              </div>
              <div className="mt-6 space-y-2">
                <a
                  href={`mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Partnership enquiry")}`}
                  className="btn w-full rounded-xl border-0 bg-[var(--brand-gold)] font-bold text-[#2a1a05] hover:bg-[var(--brand-gold-soft)]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" /> Email the team
                </a>
                <Link href="/your-server" className="btn btn-outline w-full rounded-xl border-white/25 font-bold text-white hover:border-white hover:bg-white/10">
                  Submit your server <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>

          <div className="mt-10">
            <SectionHeading
              eyebrow="Popular right now"
              title="More communities worth a look"
              href="/servers/players"
              linkLabel="Most played"
            />
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {featured.slice(0, 6).map((server) => (
                <ServerMiniCard key={server.id} server={server} metric="votes" showTagline />
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
