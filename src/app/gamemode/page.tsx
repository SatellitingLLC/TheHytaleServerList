import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Search } from "lucide-react";
import { DirectoryTabs } from "@/components/directory-tabs";
import { TagIcon } from "@/components/tag-icon";
import { PageHero, SectionHeading } from "@/components/ui";
import { getDirectoryStats } from "@/lib/data";
import { GAMEMODES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Hytale Gamemodes — Explore Every Way to Play",
  description:
    "Explore Hytale server gamemodes: Survival, MMORPG, PvP, PvE, Skyblock, Modded, MiniGames, Roleplay, Factions, Towny, Anarchy, Hardcore, Creative and more.",
};

export default async function GamemodesPage() {
  const stats = await getDirectoryStats();
  const counts = new Map(stats.tags.map((entry) => [entry.tag, entry.count]));

  return (
    <>
      <PageHero
        eyebrow="Pick your playstyle"
        title="Hytale Gamemodes"
        description="From classic survival to competitive arenas and story-driven roleplay, every Hytale community puts its own spin on Orbis. Explore the gamemodes below to find the worlds that match how you like to play."
        crumbs={[{ label: "Home", href: "/" }, { label: "Gamemodes" }]}
      >
        <DirectoryTabs active="" />
      </PageHero>

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GAMEMODES.map((mode) => {
              const count = counts.get(mode.slug) ?? 0;
              return (
                <Link
                  key={mode.slug}
                  href={`/gamemode/${mode.slug}`}
                  className={`surface card-lift group relative overflow-hidden rounded-3xl bg-gradient-to-br ${mode.gradient} p-5`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="icon-tile">
                      <TagIcon name={mode.icon} className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-base-content/10 bg-base-100/60 px-2.5 py-1 text-[11px] font-extrabold">
                      {count} {count === 1 ? "server" : "servers"}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-xl font-extrabold transition-colors group-hover:text-primary">
                    {mode.name} Servers
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-base-content/65">{mode.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary">
                    Explore {mode.name}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="surface-soft mt-10 grid gap-6 rounded-3xl p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="eyebrow mb-2">Not sure where to start?</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Mix and match your perfect world</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/65">
                Many communities combine several gamemodes — an MMORPG with factions and an economy, or a
                survival server with Skyblock and minigames. Use our advanced search to combine tags,
                filter by region or version, and sort by rating, votes or live player count.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/find" className="btn btn-primary btn-sm rounded-xl font-bold">
                  <Search className="h-4 w-4" aria-hidden="true" /> Open advanced search
                </Link>
                <Link href="/tags" className="btn btn-outline btn-sm rounded-xl font-bold">
                  Browse every tag
                </Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { icon: Compass, title: "Compare by votes", text: "See which worlds players are backing this month." },
                { icon: Compass, title: "Read player reviews", text: "Real ratings on gameplay, community and staff." },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-2xl border border-base-content/10 bg-base-100/60 p-4">
                  <span className="icon-tile h-9 w-9 shrink-0 rounded-xl">
                    <item.icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-base-content/60">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14">
            <SectionHeading
              eyebrow="Gamemode guide"
              title="What are Hytale gamemodes?"
              description="A quick primer on the most common ways communities shape the game."
              align="center"
            />
            <div className="grid gap-4 md:grid-cols-3">
              {[
                { t: "Survival & SMP", d: "Gather, build, trade and explore together on persistent maps. The classic Hytale experience, with or without land claims, jobs and economies." },
                { t: "RPG & MMORPG", d: "Deep progression, classes, skills, quests, dungeons and bosses. Expect long-term goals and group content in worlds that keep growing." },
                { t: "Competitive play", d: "PvP, factions, anarchy and minigames test your skill. From kit duels to lawless launch-day maps, there is a challenge for every taste." },
              ].map((item) => (
                <div key={item.t} className="surface rounded-2xl p-5">
                  <h3 className="font-display text-lg font-extrabold">{item.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/65">{item.d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
