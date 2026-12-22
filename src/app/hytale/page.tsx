import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  Download,
  Gamepad2,
  Globe2,
  Hammer,
  Server,
  Shield,
  ShoppingBag,
  Sparkles,
  Swords,
  Users,
} from "lucide-react";
import { PageHero, SectionHeading } from "@/components/ui";
import { GAMEMODES } from "@/lib/constants";
import { TagIcon } from "@/components/tag-icon";

export const metadata: Metadata = {
  title: "What is Hytale? — Orbis, Servers & Getting Started",
  description:
    "A quick introduction to Hytale: the world of Orbis, what you can do, how multiplayer servers work and how to get started on PC, Mac or Linux.",
};

const OFFICIAL_LINKS = [
  { href: "https://hytale.com", label: "Hytale.com", hint: "Official website & announcements", icon: Globe2 },
  { href: "https://store.hytale.com", label: "Hytale Store", hint: "Buy the game and editions", icon: ShoppingBag },
  { href: "https://hytale.com/download", label: "Download Launcher", hint: "Get the official game launcher", icon: Download },
  { href: "https://hytale.fandom.com/wiki/Hytale_Wiki", label: "Community Wiki", hint: "Items, lore and guides", icon: BookOpen },
];

export default function HytalePage() {
  return (
    <>
      <PageHero
        eyebrow="Game overview"
        title="What is Hytale?"
        description="Hytale is a sandbox adventure game set in a vast, hand-crafted world called Orbis. It blends exploration, building, crafting and combat with the freedom to create your own worlds, adventures and multiplayer communities."
        crumbs={[{ label: "Home", href: "/" }, { label: "Hytale" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Play in Orbis</p>
              <p className="mt-0.5 text-xs text-base-content/55">PC · Mac · Linux</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="surface-strong rounded-[2rem] p-6 sm:p-8">
              <p className="eyebrow mb-2">The world</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">A living sandbox built for adventure</h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                <p>
                  Hytale is developed by Hypixel Studios. After a long and well-documented journey, the
                  original founders reacquired the project and released it into Early Access on January 13,
                  2026. Updates have shipped at a rapid pace, adding new creative tools, controller support,
                  server discovery and whole new ways to play.
                </p>
                <p>
                  At its heart, Hytale is about choice. You can set out alone to explore biomes, ruins and
                  dungeons; build a base that rivals a small city; dive into the story and characters; or
                  jump into multiplayer worlds with hundreds of other players.
                </p>
                <p>
                  The game ships with powerful creation tools — from a block-based building system and
                  sculpting brushes to a scripting and node-based logic editor. That is why Hytale servers
                  can feel like entirely different games: modded MMORPGs, skyblock factories, roleplay
                  settlements and lawless anarchy worlds all run on the same foundation.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Compass, title: "Explore", text: "Travel across varied biomes, discover secrets and take on dynamic encounters." },
                { icon: Hammer, title: "Build", text: "Construct anything from a cosy cabin to a floating city with creative tools." },
                { icon: Swords, title: "Fight", text: "Learn enemy patterns, master weapons and magic, and take on bosses with friends." },
                { icon: Users, title: "Play together", text: "Join community servers, make parties and write your own multiplayer stories." },
              ].map((item) => (
                <div key={item.title} className="surface card-lift rounded-3xl p-5">
                  <span className="icon-tile mb-3">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-base-content/65">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14">
            <SectionHeading
              eyebrow="Get started"
              title="How to jump into Hytale"
              description="Three simple steps to your first adventure — and how to find a community once you are in."
              align="center"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { n: "01", icon: ShoppingBag, title: "Get the game", text: "Purchase Hytale from the official store. Choose the edition that suits you, then create your account.", href: "https://store.hytale.com", cta: "Visit Hytale Store" },
                { n: "02", icon: Download, title: "Install the launcher", text: "Download the official launcher, sign in and let it install the latest game version. Keep it updated to match server versions.", href: "https://hytale.com/download", cta: "Download launcher" },
                { n: "03", icon: Server, title: "Join a server", text: "In Hytale open Servers → Add Server, paste an address from our directory and join. Vote for the worlds you enjoy!", href: "/servers", cta: "Browse servers" },
              ].map((step) => {
                const external = step.href.startsWith("http");
                return (
                  <div key={step.n} className="surface flex flex-col rounded-3xl p-6">
                    <div className="flex items-center justify-between">
                      <span className="step-number">{step.n}</span>
                      <span className="icon-tile">
                        <step.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-extrabold">{step.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-base-content/65">{step.text}</p>
                    {external ? (
                      <a href={step.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline">
                        {step.cta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link href={step.href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline">
                        {step.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_20rem]">
            <section className="surface rounded-[2rem] p-6 sm:p-8">
              <p className="eyebrow mb-2">Official links</p>
              <h2 className="font-display text-2xl font-extrabold">Go straight to the source</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                For account support, billing, patch notes and official announcements, always use Hypixel
                Studios&apos; official channels. We are an independent fan directory and cannot help with
                game account issues.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {OFFICIAL_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="surface-soft card-lift group flex items-center gap-3.5 rounded-2xl p-4"
                  >
                    <span className="icon-tile shrink-0 h-10 w-10 rounded-xl">
                      <link.icon className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1 font-display text-base font-extrabold group-hover:text-primary">
                        {link.label} <ArrowUpRight className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
                      </span>
                      <span className="mt-0.5 block text-xs text-base-content/55">{link.hint}</span>
                    </span>
                  </a>
                ))}
              </div>
            </section>

            <aside className="surface rounded-[2rem] p-6">
              <p className="eyebrow mb-2">Find your world</p>
              <h2 className="font-display text-2xl font-extrabold">Popular ways to play</h2>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {GAMEMODES.map((mode) => (
                  <Link key={mode.slug} href={`/servers?tags=${encodeURIComponent(mode.slug)}`} className="chip">
                    <TagIcon name={mode.icon} className="h-3.5 w-3.5" /> {mode.name}
                  </Link>
                ))}
              </div>
              <div className="divider-glow my-5" />
              <div className="flex items-start gap-2.5 text-xs leading-relaxed text-base-content/60">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  Hytale servers are free to join once you own the game. You never need a separate account
                  for our directory to browse or vote.
                </span>
              </div>
              <Link href="/servers" className="btn btn-primary btn-sm mt-4 w-full rounded-xl gap-2 font-bold">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Discover servers
              </Link>
            </aside>
          </div>

          <div className="surface-soft mt-6 rounded-2xl p-5 text-xs leading-relaxed text-base-content/55">
            <b className="text-base-content/75">Disclaimer:</b> Hytale and associated Hytale images are
            copyright of Hypixel Studios. The Hytale Server List is not an official Hytale service and is
            not approved by or associated with Hypixel Studios. Game features and availability may change
            during Early Access — check the official website for the latest information.
          </div>
        </div>
      </section>
    </>
  );
}
