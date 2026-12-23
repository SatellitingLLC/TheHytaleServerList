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
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description:
    "Help and FAQ for The Hytale Server List: joining servers, voting, reviews, listing information, Votifier vote rewards, the optional HTTP vote-rewards API and account support.",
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
        a: "The Hytale Server List is an independent, community-run directory of Hytale multiplayer servers. You can filter servers by gamemode, country, version and tags, compare them by player votes and reviews, and copy a server's address to join from Hytale.",
      },
      {
        q: "How do I join a server from the list?",
        a: "Open a server's page, copy its address, then in Hytale open the Servers tab, choose Add Server and paste the address. Give it a name, save it and press Join. Make sure your Hytale version matches the server's version.",
      },
      {
        q: "Do I need an account to use the site?",
        a: "No. You can browse, search and vote for servers without an account. A free account lets you save favourite servers, leave reviews, add and manage your own server listings, and manage your profile.",
      },
      {
        q: "Why can't I connect to a server?",
        a: (
          <>
            Check the address and port, make sure your game version matches the server&apos;s listed
            version, and check whether the server shows online. Whitelisted communities may ask you
            to apply in their Discord first. If you still can&apos;t get in, our guide to{" "}
            <Link
              href="/blog/2/cant-join-hytale-server-how-to-fix"
              className="font-bold text-primary hover:underline"
            >
              fixing Hytale connection problems
            </Link>{" "}
            covers the common causes.
          </>
        ),
      },
    ],
  },
  {
    id: "voting",
    eyebrow: "Votes & reviews",
    title: "How rankings and reviews work",
    icon: Vote,
    faqs: [
      {
        q: "How are servers ranked?",
        a: "The main ranking is ordered by votes cast during the current calendar month. A scheduled job resets monthly vote totals to zero at 00:00 UTC on the first of each month, so new and growing communities have a chance to reach the top. All-time votes are kept separately.",
      },
      {
        q: "How often can I vote?",
        a: "Once every 24 hours per server. You only need to enter your Hytale username on the vote page; no account is required. Votes are limited using a one-way HMAC fingerprint of your network address, so your raw IP address is not stored in the application database. We may remove votes that break the rules.",
      },
      {
        q: "Do servers reward votes?",
        a: (
          <>
            Many do. Native Votifier push is the default reward path: after a player votes, the site
            sends the vote to the server&apos;s Votifier listener (V2 with a token and HMAC is
            recommended; V1 with an RSA key is supported for older listeners). Servers whose hosts
            cannot accept incoming connections can use the optional HTTP pull/claim API instead. Use
            only one reward path per server to avoid double rewards. See the{" "}
            <Link href="/votifier-setup" className="font-bold text-primary hover:underline">
              Votifier setup guide
            </Link>{" "}
            and the{" "}
            <Link href="/help/api" className="font-bold text-primary hover:underline">
              API documentation
            </Link>{" "}
            for details.
          </>
        ),
      },
      {
        q: "How do I set up vote rewards for my server?",
        a: (
          <>
            Install a Votifier-compatible listener mod on your server and open its TCP port (8192 by
            default). Sign in, open Manage servers and click Edit next to your listing. In the
            Votifier vote push section, enable push, enter your listener&apos;s public hostname or IP,
            port and protocol, and save. For V2, use a token of 16–512 printable ASCII characters with
            no spaces and add the same token under the key{" "}
            <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">
              The Hytale Server List
            </code>{" "}
            in your listener config. For V1, paste the RSA public key from your listener&apos;s{" "}
            <code className="rounded bg-base-content/8 px-1 py-0.5 font-mono text-[11px]">
              rsa/public.key
            </code>{" "}
            file into the V1 RSA public key field. Votes are pushed once and never block or fail the
            vote itself. The{" "}
            <Link href="/votifier-setup" className="font-bold text-primary hover:underline">
              Votifier setup guide
            </Link>{" "}
            walks through the full process.
          </>
        ),
      },
      {
        q: "Who can write reviews?",
        a: "Any signed-in member can leave one review per server with a 1–5 star rating. Reviews cannot be edited in place: you can delete your own review from the server page or your account and submit a new one. Administrators may remove reviews that break the rules.",
      },
      {
        q: "Who writes the blog articles?",
        a: "Only administrators can write, edit or publish blog articles. Player accounts cannot create blog posts.",
      },
    ],
  },
  {
    id: "server-owners",
    eyebrow: "Server owners",
    title: "Listing, FAQ, status & uptime",
    icon: Server,
    faqs: [
      {
        q: "How do I get my server listed?",
        a: (
          <>
            Create a free account, sign in, and open{" "}
            <Link href="/manage/servers/add" className="font-bold text-primary hover:underline">
              Manage servers → Add a server
            </Link>{" "}
            (also linked from the List Your Server page). Fill in your server details, including a
            description of up to 5,000 words (Markdown supported), country/region, up to 5 gamemodes
            or tags, optional links, uploaded banner and icon images (PNG, JPEG, WebP or GIF, up to
            5 MB), and optional FAQ entries built from the site&apos;s question bank with plain-text
            answers of up to 500 characters. Your URL slug is generated automatically from the
            server name. Publish and the listing goes live immediately. Listing is free.
          </>
        ),
      },
      {
        q: "Can I manage my own listing?",
        a: "Yes. Sign in and open Manage servers to edit or remove listings you added. You can update your listing content yourself — server name, tagline, description, country/region, up to 5 tags, hostname/IP and port, links, uploaded banner and icon images, FAQ entries, Votifier settings and your API key — and changes go live as soon as you save them. The URL slug is generated from the server name automatically. Version, status, player counts, max players and uptime are not owner-editable and are maintained by the site. Site administrators can still edit, unpublish or remove any listing that breaks the rules.",
      },
      {
        q: "How do I add an FAQ to my listing?",
        a: "Open Manage servers → Edit listing and use the FAQ builder. Choose questions from the site's question bank and write your own plain-text answer for each, up to 500 characters (Markdown is not supported). You can add up to 20 entries, and the FAQ appears on your server page once you add at least one, with FAQPage structured data included only when the FAQ is present. The FAQ is no longer generated from listing details; you can edit or remove entries at any time.",
      },
      {
        q: "How are player counts and status updated?",
        a: "Version, status, player counts, maximum players and uptime are maintained by the site, not edited by listing owners. They are currently set by the site team; automated server querying is planned for later, so these values are listing snapshots rather than live server pings and can lag behind during peak hours or restarts. Check in-game or in the community's Discord before connecting.",
      },
      {
        q: "Which query plugins are supported?",
        a: "The directory does not query game servers yet. Plugins such as HyQuery, One Query or a Nitrado WebServer + Query setup do not feed live numbers into your listing. Version, status, player counts, maximum players and uptime are currently maintained by the site team from listing snapshots; server querying is planned for later. You can mention your setup in your listing description for context.",
      },
      {
        q: "How does uptime tracking work?",
        a: "Uptime is a percentage maintained on the listing by the site (currently set by the site team) as part of the listing snapshot. It is not measured automatically over time yet, and owners cannot edit it. Servers that stay offline for long periods may be unpublished or removed to keep the directory useful for players.",
      },
      {
        q: "How do I get or change my server's API key?",
        a: (
          <>
            Each server has its own API key, used by the optional HTTP pull/claim API to check and
            claim votes and to fetch voter lists and reports. Native Votifier push uses the Votifier
            section in your listing editor instead and does not need the key. Open Manage servers →
            Edit listing to view and copy your server&apos;s API key. If a key is exposed, contact the
            admin team to have it replaced. See the{" "}
            <Link href="/help/api" className="font-bold text-primary hover:underline">
              API documentation
            </Link>{" "}
            for endpoints and parameters.
          </>
        ),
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
        a: (
          <>
            Open the{" "}
            <Link href="/forgot-password" className="font-bold text-primary hover:underline">
              Forgot password page
            </Link>{" "}
            from the sign-in screen and enter the email address linked to your account. If an account
            exists for that email, a reset link is sent to it. Check your inbox and spam folder, and
            request a new link if the old one expires.
          </>
        ),
      },
      {
        q: "How do I report a server or review?",
        a: `Email ${SITE_EMAIL} with a link to the listing or review and a short explanation. Reports about scams, stolen artwork, abusive content or vote manipulation are prioritised.`,
      },
      {
        q: "Is The Hytale Server List affiliated with Hytale?",
        a: "No. We are an independent fan project, not approved by or associated with Hypixel Studios. Hytale and associated Hytale images are copyright of Hypixel Studios. For game support, contact the official Hytale team.",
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
        description="Answers to common questions about browsing servers, voting, reviews, accounts and getting your server listed. If you can't find what you need, email the admin team."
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
                <Link href="/blog/3/why-am-i-lagging-in-hytale-fix-guide" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" /> Fixing Hytale lag
                </Link>
                <Link href="/blog/2/cant-join-hytale-server-how-to-fix" className="btn btn-ghost btn-sm w-full justify-start gap-2 rounded-xl font-bold">
                  <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" /> Can&apos;t join a server?
                </Link>
              </div>
            </div>

            <div className="surface-soft rounded-3xl p-5">
              <p className="eyebrow mb-1.5">Still stuck?</p>
              <h2 className="font-display text-lg font-extrabold">Contact the admin team</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/62">
                Email the admin team for reports, corrections or anything else. You can configure
                Votifier and view your API key yourself from Manage servers.
              </p>
              <a href={`mailto:${SITE_EMAIL}`} className="btn btn-primary btn-sm mt-4 w-full rounded-xl gap-2 font-bold">
                <Mail className="h-4 w-4" aria-hidden="true" /> {SITE_EMAIL}
              </a>
              <p className="mt-2 text-center text-[11px] text-base-content/45">We&apos;re a small volunteer team and reply as soon as we can.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
