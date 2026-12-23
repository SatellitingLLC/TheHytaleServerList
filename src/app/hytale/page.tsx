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
  type LucideIcon,
} from "lucide-react";
import { PageHero, SectionHeading } from "@/components/ui";
import { GAMEMODES } from "@/lib/constants";
import { TagIcon } from "@/components/tag-icon";

export const metadata: Metadata = {
  title: "What is Hytale? — Orbis, Servers & Getting Started",
  description:
    "A quick introduction to Hytale: the world of Orbis, what you can do, how multiplayer servers work and how to get started on PC, Mac or Linux.",
};

type ResourceLink = {
  href: string;
  label: string;
  hint: string;
  icon: LucideIcon;
};

const OFFICIAL_LINKS: ResourceLink[] = [
  { href: "https://hytale.com", label: "Hytale.com", hint: "Official website, news and patch notes", icon: Globe2 },
  { href: "https://store.hytale.com", label: "Hytale Store", hint: "Buy the game and choose an edition", icon: ShoppingBag },
  { href: "https://hytale.com/download", label: "Download Launcher", hint: "Get the official game launcher", icon: Download },
];

const COMMUNITY_LINKS: ResourceLink[] = [
  { href: "https://hytale.fandom.com/wiki/Hytale_Wiki", label: "Community Wiki", hint: "Fan-run wiki for items, lore and guides", icon: BookOpen },
];

function ResourceLinkCard({ link }: { link: ResourceLink }) {
  return (
    <a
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
  );
}

export default function HytalePage() {
  return (
    <>
      <PageHero
        eyebrow="Game overview"
        title="What is Hytale?"
        description="Hytale is a sandbox adventure game developed by Hypixel Studios. Set in the world of Orbis, the game combines exploration, building, crafting, combat and player-created content. You can explore on your own, make your own content, or join multiplayer servers with different game modes and communities."
        crumbs={[{ label: "Home", href: "/" }, { label: "Hytale" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold leading-tight">Available on</p>
              <p className="mt-0.5 text-xs text-base-content/55">PC · Mac · Linux</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="surface-strong rounded-[2rem] p-6 sm:p-8">
              <p className="eyebrow mb-2">The game</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Orbis, Early Access and what you can do</h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-base-content/68">
                <p>
                  Hytale is developed by Hypixel Studios. The studio reacquired the game from Riot Games
                  in November 2025 and released it into Early Access on January 13, 2026. It is available
                  on Windows, Mac and Linux through the official Hytale Launcher. The game is still in
                  Early Access, so features, balance and performance are still changing, and updates
                  arrive often. Check the official channels below for the current state of the game.
                </p>
                <p>
                  Orbis is the game&apos;s world. It is procedurally generated, so terrain, biomes, ruins
                  and other points of interest are created by the game as you explore rather than placed
                  by hand in one fixed map. You can head out alone or with friends, build and craft,
                  fight creatures and bosses, and use the game&apos;s creation tools to make your own
                  content.
                </p>
                <p>
                  Multiplayer runs on player-run servers. You can host your own world, add mods and
                  plugins, and shape the experience for friends or a wider community. Some servers stay
                  close to vanilla survival, while others use custom content to run minigames, roleplay
                  worlds or RPG-style progression. That variety is why this directory exists: you can
                  browse servers by game mode, version and region, or read our{" "}
                  <Link href="/hosting" className="font-bold text-primary hover:underline">hosting guide</Link>{" "}
                  if you want to run one yourself.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Compass, title: "Explore", text: "Explore procedurally generated biomes, ruins, dungeons and other points of interest, alone or with friends." },
                { icon: Hammer, title: "Build", text: "Build block by block or with creative tools, from a small base to a large settlement." },
                { icon: Swords, title: "Fight", text: "Take on creatures and bosses with weapons and magic, alone or with friends." },
                { icon: Users, title: "Play together", text: "Join player-run servers, team up with friends and try different game modes." },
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
              description="Buy the game, install the launcher and join a server. Here is what each step involves."
              align="center"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { n: "01", icon: ShoppingBag, title: "Get the game", text: "Buy Hytale from the official store, choose an edition and create your account.", href: "https://store.hytale.com", cta: "Visit Hytale Store" },
                { n: "02", icon: Download, title: "Install the launcher", text: "Download the official launcher, sign in and install the game. Keep it updated: Hytale clients and servers currently need matching versions to connect.", href: "https://hytale.com/download", cta: "Download launcher" },
                { n: "03", icon: Server, title: "Join a server", text: "In Hytale, open Servers → Add Server, paste an address from our directory and join. If you enjoy a server, vote for it to help other players find it.", href: "/servers", cta: "Browse servers" },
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
              <p className="eyebrow mb-2">Official links and community resources</p>
              <h2 className="font-display text-2xl font-extrabold">Go straight to the source</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                For account support, billing, patch notes and official announcements, use Hypixel
                Studios&apos; official channels. The community wiki is run by fans and is useful for
                items, lore and guides. We are an independent fan directory and cannot help with game
                account issues.
              </p>
              <p className="mt-6 text-xs font-bold uppercase tracking-wider text-base-content/45">Official</p>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {OFFICIAL_LINKS.map((link) => (
                  <ResourceLinkCard key={link.href} link={link} />
                ))}
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-base-content/45">Community-run</p>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {COMMUNITY_LINKS.map((link) => (
                  <ResourceLinkCard key={link.href} link={link} />
                ))}
              </div>
            </section>

            <aside className="surface rounded-[2rem] p-6">
              <p className="eyebrow mb-2">Find your world</p>
              <h2 className="font-display text-2xl font-extrabold">Browse by game mode</h2>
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
                  You need to own Hytale to join servers in-game. Browsing the directory and voting for
                  servers does not require an account.
                </span>
              </div>
              <Link href="/servers" className="btn btn-primary btn-sm mt-4 w-full rounded-xl gap-2 font-bold">
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Browse servers
              </Link>
            </aside>
          </div>

          <div className="surface-soft mt-6 rounded-2xl p-5 text-xs leading-relaxed text-base-content/55">
            <b className="text-base-content/75">Disclaimer:</b> Hytale and associated Hytale images are
            copyright of Hypixel Studios. The Hytale Server List is not an official Hytale service and is
            not approved by or associated with Hypixel Studios. Server names, banners, icons and
            descriptions belong to their respective communities. Game features and availability may change
            during Early Access — check the official website for the latest information.
          </div>
        </div>
      </section>
    </>
  );
}
