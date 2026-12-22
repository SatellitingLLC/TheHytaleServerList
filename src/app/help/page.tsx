import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  Code2,
  LifeBuoy,
  Mail,
  MessageCircleQuestion,
  Server,
  ShieldCheck,
  Vote,
  Zap,
} from "lucide-react";
import { PageHero } from "@/components/ui";
import { SITE_EMAIL, SUBMISSIONS_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description:
    "Help centre for The Hytale Server List: joining servers, voting, reviews, listing snapshots, Votifier vote rewards, the optional HTTP vote-rewards API and account support.",
};

const SECTIONS = [
  {
    id: "getting-started",
    eyebrow: "Getting started",
    title: "Players & browsing",
    icon: BookOpen,
    faqs: [
      {
        q: "What is The Hytale Server List?",
        a: "We are an independent, community-run directory for Hytale multiplayer servers. You can browse communities by gamemode, country, version and tags, compare them by player votes and reviews, and copy a server's address to join from Hytale.",
      },
      {
        q: "How do I join a server from the list?",
        a: "Open a server's page, copy its address, then in Hytale open the Servers tab, choose Add Server and paste the address. Give it a name, save it and press Join. Make sure your Hytale version matches the server's version.",
      },
      {
        q: "Do I need an account to use the site?",
        a: "No. Browsing, searching and voting for servers work without an account. A free account lets you save favourite servers, write reviews and manage your profile. Accounts are powered by Supabase Auth.",
      },
      {
        q: "Why can't I connect to a server?",
        a: "Check the address and port, confirm your game version matches the server's listed version, and check whether the server shows online. Whitelisted communities may require you to apply in their Discord first. Our blog has a full troubleshooting guide.",
      },
    ],
  },
  {
    id: "voting",
    eyebrow: "Votes & reviews",
    title: "How rankings and feedback work",
    icon: Vote,
    faqs: [
      {
        q: "How are servers ranked?",
        a: "The main ranking is ordered by votes cast during the current calendar month. A scheduled job resets monthly vote totals to zero at 00:00 UTC on the first of each month, giving new and growing communities a fair chance to reach the top. All-time votes are kept separately.",
      },
      {
        q: "How often can I vote?",
        a: "Once every 24 hours per server. You only need to enter your Hytale username on the vote page — there is no account requirement. Votes are limited using an HMAC fingerprint of your network address; abuse may result in votes being reset.",
      },
      {
        q: "Do servers reward votes?",
        a: "Many do. Native Votifier push is the standard reward path: the site pushes each successful vote to the server's Votifier-compatible listener (V2 token/HMAC recommended, V1 RSA legacy), configured by admins under Admin → Servers → [server] → Votifier vote push. For hosts that cannot open a listener port, an optional HTTP pull/claim API lets owners check whether a username voted in the last 24 hours and mark the vote as claimed after granting the reward. Owners should use only one reward path per server to avoid double rewards. See the Votifier setup guide for details.",
      },
      {
        q: "How does Votifier vote rewards setup work?",
        a: "Install a Votifier-compatible listener mod on your Hytale server, open its TCP port (default 8192), then ask the admin team to enable Votifier vote push for your listing with your listener hostname/IP, port and protocol. V2 is recommended: generate a token in Admin, add it under the key \"The Hytale Server List\" in your listener config, and the site signs each vote with HMAC-SHA256. V1 legacy uses the RSA public key from your listener's rsa/public.key. Votes are pushed once and never block the vote itself; see the Votifier setup guide for the full walkthrough.",
      },
      {
        q: "Who can write reviews?",
        a: "Any signed-in member can leave one review per server with a 1–5 star rating. Reviews cannot be edited in place: you can delete your own review at any time from the server page or your account and submit a new one. Administrators may remove reviews that break the rules.",
      },
      {
        q: "Who writes the blog articles?",
        a: "Only administrators can author, edit or publish blog posts. Player accounts cannot create blog content — this is enforced both in the application and in database row-level security policies.",
      },
    ],
  },
  {
    id: "server-owners",
    eyebrow: "Server owners",
    title: "Listing, status & uptime",
    icon: Server,
    faqs: [
      {
        q: "How do I get my server listed?",
        a: `Listings are curated by our admin team. Email ${SUBMISSIONS_EMAIL} with your server name, address, version, country, tagline, description, tags, banner and icon. We review each submission to keep the directory accurate and safe. Listing is free.`,
      },
      {
        q: "Can I manage my own listing?",
        a: "Listings are managed by site administrators, not by public accounts. Send updates to the admin team by email and we will apply them. If you are an administrator, sign in and open the admin dashboard to add or edit servers directly.",
      },
      {
        q: "How are player counts and status updated?",
        a: "Server status, player counts, version and uptime are maintained by our admin team as listing snapshots when listings are reviewed or updated; they are not automatic live server pings or query-plugin checks. Player numbers shown are snapshots and may lag behind real-time values during peak hours or restarts, so verify in-game or in the community's Discord before connecting.",
      },
      {
        q: "Which query plugins are supported?",
        a: "The directory does not run automatic query-plugin checks. Status, player counts and uptime are admin-maintained listing snapshots. If you use a query plugin such as HyQuery, One Query or a Nitrado WebServer + Query setup, you can mention it in your listing request for context, but the numbers displayed here are not live query results.",
      },
      {
        q: "How does uptime tracking work?",
        a: "The directory does not automatically track uptime over time. Uptime is a percentage maintained by our admin team as part of the listing snapshot and may be out of date; servers that remain offline for extended periods may be unpublished or removed to keep the directory useful for players.",
      },
      {
        q: "I need to get or change my server's API key.",
        a: "API keys are generated per server and stored in a private table readable only by administrators and trusted server-side code. They are used by the optional HTTP pull/claim API (checking/claiming votes and fetching voter lists/reports); native Votifier push uses the Votifier settings in Admin instead and does not need the API key. Administrators see each key under Admin → Servers → [server] → Server API key. Server owners should ask the admin team for their key. If a key is exposed or abused, contact the admin team; replacing it is an admin-side database operation rather than a self-service screen.",
      },
    ],
  },
  {
    id: "account",
    eyebrow: "Account & safety",
    title: "Accounts, privacy & reporting",
    icon: ShieldCheck,
    faqs: [
      {
        q: "How do I reset my password?",
        a: "Use the Forgot password link on the sign-in page. We will email you a secure reset link. If it expires, request a new one. On local development the email is captured by the Mailpit inbox at http://127.0.0.1:55324 rather than sent externally (confirm the URL with supabase status → MAILPIT_URL). The checked-in local config disables email confirmations, so registration signs in immediately.",
      },
      {
        q: "How do I report a server or review?",
        a: `Email ${SITE_EMAIL} with a link to the listing or review and a short explanation. Reports about scams, stolen artwork, abusive content or vote manipulation are prioritised.`,
      },
      {
        q: "Is The Hytale Server List affiliated with Hytale?",
        a: "No. We are an independent fan project. Hytale and associated Hytale images are copyright of Hypixel Studios. We are not approved by or associated with Hypixel Studios. For game support, contact the official Hytale team.",
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHero
        eyebrow="Help centre"
        title="How can we help?"
        description="Answers to the most common questions about browsing servers, voting, reviews, accounts and getting your community listed. Can't find what you need? The admin team is one email away."
        crumbs={[{ label: "Home", href: "/" }, { label: "Help & FAQ" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <LifeBuoy className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Quick answers</p>
              <p className="mt-0.5 text-xs text-base-content/55">{SECTIONS.reduce((sum, section) => sum + section.faqs.length, 0)} questions answered</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-9">
        <div className="section-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0 space-y-10">
            {SECTIONS.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-28">
                <div className="mb-4 flex items-start gap-3">
                  <span className="icon-tile shrink-0 h-11 w-11 rounded-2xl">
                    <section.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="eyebrow mb-0.5">{section.eyebrow}</p>
                    <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{section.title}</h2>
                  </div>
                </div>
                <div className="space-y-3">
                  {section.faqs.map((faq) => (
                    <details key={faq.q} className="collapse collapse-plus surface rounded-2xl">
                      <summary className="collapse-title pr-10 text-sm font-bold sm:text-base">{faq.q}</summary>
                      <div className="collapse-content">
                        <p className="text-sm leading-relaxed text-base-content/65">{faq.a}</p>
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28">
            <div className="surface rounded-3xl p-5">
              <p className="eyebrow mb-1.5">On this page</p>
              <h2 className="font-display text-lg font-extrabold">Jump to a section</h2>
              <nav className="mt-3 space-y-1" aria-label="Help sections">
                {SECTIONS.map((section) => (
                  <a key={section.id} href={`#${section.id}`} className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-base-content/65 transition hover:bg-base-content/5 hover:text-primary">
                    <section.icon className="h-4 w-4 opacity-60" aria-hidden="true" /> {section.title}
                  </a>
                ))}
              </nav>
            </div>

            <div className="surface rounded-3xl p-5">
              <p className="eyebrow mb-1.5">Popular guides</p>
              <h2 className="font-display text-lg font-extrabold">Go deeper</h2>
              <div className="mt-3 space-y-2">
                <Link href="/votifier-setup" className="btn btn-outline btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <Zap className="h-4 w-4" aria-hidden="true" /> Votifier &amp; vote rewards
                </Link>
                <Link href="/help/api" className="btn btn-outline btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <Code2 className="h-4 w-4" aria-hidden="true" /> API documentation
                </Link>
                <Link href="/blog/why-am-i-lagging-in-hytale-fix-guide" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" /> Fixing Hytale lag
                </Link>
                <Link href="/blog/cant-join-hytale-server-how-to-fix" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" /> Can&apos;t join a server?
                </Link>
              </div>
            </div>

            <div className="surface-soft rounded-3xl p-5">
              <p className="eyebrow mb-1.5">Still stuck?</p>
              <h2 className="font-display text-lg font-extrabold">Contact the admin team</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/62">
                Send us a message and we will get back to you as soon as we can. For listing requests,
                include your server details.
              </p>
              <a href={`mailto:${SITE_EMAIL}`} className="btn btn-primary btn-sm mt-4 w-full rounded-xl gap-2 font-bold">
                <Mail className="h-4 w-4" aria-hidden="true" /> {SITE_EMAIL}
              </a>
              <p className="mt-2 text-center text-[11px] text-base-content/45">Typical response time: 1–2 business days.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
