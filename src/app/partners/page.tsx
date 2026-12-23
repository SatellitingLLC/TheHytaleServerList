import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clapperboard,
  Cloud,
  Globe2,
  Handshake,
  HeartHandshake,
  Mail,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { PageHero, SectionHeading } from "@/components/ui";
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Partners",
  description:
    "Partnership information for The Hytale Server List: who we work with, what we look for, and how to get in touch. Partnerships are with websites, companies, and creators, not individual server listings.",
};

const PARTNER_AREAS = [
  {
    icon: Cloud,
    title: "Hosting providers",
    text: "Hytale server hosts that want to offer practical resources or clearly labelled placements. Commercial placements never change the vote-based directory order.",
  },
  {
    icon: Globe2,
    title: "Community websites & directories",
    text: "Fan sites, wikis, news pages, and other Hytale directories interested in cross-promotion, shared resources, or linking to each other.",
  },
  {
    icon: Clapperboard,
    title: "Creators & media",
    text: "Video creators, streamers, podcasters, and news sites that cover Hytale and want to use our media kit, reference directory data, or discuss coverage.",
  },
  {
    icon: Wrench,
    title: "Tools & companies",
    text: "Developers of server panels, APIs, mods, and other services that help people run or enjoy Hytale servers, and who want to collaborate on guides or resources.",
  },
];

const STEPS = [
  {
    n: "01",
    icon: Mail,
    title: "Send an introduction",
    text: "Email us with who you are, a link to your website or company, and the kind of collaboration you have in mind. A short note is enough.",
  },
  {
    n: "02",
    icon: ShieldCheck,
    title: "Review and talk",
    text: "We look at your site or product and how it relates to Hytale. We're a small team, so we pass on ideas that aren't a good fit for our visitors.",
  },
  {
    n: "03",
    icon: Handshake,
    title: "Agree on the details",
    text: "Before anything goes live, we confirm what each side will do, how any commercial element will be labelled, and how either side can end the arrangement.",
  },
  {
    n: "04",
    icon: CheckCircle2,
    title: "Launch and check in",
    text: "Once it's live, we keep an eye on how it's going and update or remove anything that turns out to be inaccurate or no longer useful.",
  },
];

const WHAT_WE_LOOK_FOR = [
  "A real, maintained website or company with a clear owner and purpose.",
  "Genuine relevance to Hytale players, server owners, or the wider community.",
  "Accurate claims — no misleading rankings, fake numbers, or implied official Hytale status.",
  "Respect for users: no spam, deceptive downloads, malware, or misleading data practices.",
  "Clear disclosure of anything commercial, with the main rankings left to player votes.",
];

export default function PartnersPage() {
  const mailto = `mailto:${SITE_EMAIL}?subject=${encodeURIComponent("Partnership enquiry")}&body=${encodeURIComponent(
    "Hello,\n\nWho we are:\nWebsite or company:\nWhat we have in mind:\n",
  )}`;

  return (
    <>
      <PageHero
        eyebrow="Partnerships"
        title="Partners"
        description="We're interested in working with websites, hosting providers, content creators, and developers who support the Hytale community. If you have a service or resource that could benefit our visitors, we'd like to hear from you. Partnerships are with websites, companies, and creators, not individual Hytale server listings."
        crumbs={[{ label: "Home", href: "/" }, { label: "Partners" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Handshake className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Websites &amp; companies</p>
              <p className="mt-0.5 text-xs text-base-content/55">Hosts · Media · Tools · Directories</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div>
            <SectionHeading
              eyebrow="Partnership areas"
              title="Websites and companies we can work with"
              description="These are the areas where a partnership usually makes sense."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PARTNER_AREAS.map((area) => (
                <div key={area.title} className="surface card-lift rounded-3xl p-6">
                  <span className="icon-tile mb-4 h-12 w-12 rounded-2xl">
                    <area.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-extrabold">{area.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">{area.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16">
            <SectionHeading
              eyebrow="How it works"
              title="From first email to launch"
              description="We agree on what each side will do before anything goes live."
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => (
                <div key={step.n} className="surface flex flex-col rounded-3xl p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="step-number">{step.n}</span>
                    <span className="icon-tile">
                      <step.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-extrabold">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-base-content/65">{step.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_22rem]">
            <section className="surface rounded-[2rem] p-6 sm:p-8">
              <p className="eyebrow mb-2">Before we say yes</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">What we look for</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                We&apos;re a small, independent team, so we only take on collaborations we can stand
                behind. A few things we check:
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {WHAT_WE_LOOK_FOR.map((item) => (
                  <li key={item} className="surface-soft flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-base-content/70">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="cta-band flex flex-col justify-between rounded-[2rem] p-6 sm:p-8">
              <div>
                <span className="icon-tile mb-4 border-white/15 bg-white/10 text-white">
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="eyebrow mb-2 !text-[var(--brand-gold-soft)]">Partnership enquiries</p>
                <h2 className="font-display text-2xl font-extrabold text-white">Tell us about your site or company</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70">
                  Email the team with who you are, what you run, and the kind of collaboration you
                  have in mind.
                </p>
              </div>
              <div className="mt-6 space-y-2">
                <a
                  href={mailto}
                  className="btn w-full rounded-xl border-0 bg-[var(--brand-gold)] font-bold text-[#2a1a05] hover:bg-[var(--brand-gold-soft)]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" /> Email the team
                </a>
                <p className="text-center text-[11px] font-semibold text-white/55">{SITE_EMAIL}</p>
                <Link href="/media" className="btn btn-outline w-full rounded-xl border-white/25 font-bold text-white hover:border-white hover:bg-white/10">
                  Browse the media kit <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>

          <div className="surface-soft mt-6 flex flex-col gap-4 rounded-3xl p-6 text-sm leading-relaxed text-base-content/65 sm:flex-row sm:items-center sm:justify-between">
            <p>
              New to the directory? Read{" "}
              <Link href="/about" className="font-bold text-primary hover:underline">how The Hytale Server List works</Link> or
              find answers in the{" "}
              <Link href="/help" className="font-bold text-primary hover:underline">help centre</Link>.
            </p>
            <Link href="/your-server" className="btn btn-outline btn-sm shrink-0 rounded-xl gap-1.5 font-bold">
              List a Hytale server <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
