import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TagIcon } from "@/components/tag-icon";
import { PageHero } from "@/components/ui";
import { getDirectoryStats } from "@/lib/data";
import { ALL_TAGS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Hytale Server Tags — Browse by Feature & Playstyle",
  description:
    "Browse Hytale servers by tag: survival, MMORPG, PvP, PvE, economy, roleplay, raids, quests, co-op, chill and more.",
};

export default async function TagsPage() {
  const stats = await getDirectoryStats();
  const counts = new Map(stats.tags.map((entry) => [entry.tag, entry.count]));
  const known = new Set(ALL_TAGS.map((tag) => tag.slug));
  const extraFromDb = stats.tags.filter((entry) => !known.has(entry.tag));
  const totalTagged = stats.tags.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <>
      <PageHero
        eyebrow="Tags & features"
        title="Browse Hytale Servers by Tag"
        description="Tags describe what makes a world unique — from core gamemodes to the features players care about, like player-run economies, hand-crafted quests and coordinated raids."
        crumbs={[{ label: "Home", href: "/" }, { label: "Tags" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 font-display text-xl font-extrabold text-primary">
              #
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{stats.tags.length}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">Tags in use</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_TAGS.map((tag) => {
              const count = counts.get(tag.slug) ?? 0;
              return (
                <Link
                  key={tag.slug}
                  href={`/servers?tags=${tag.slug}`}
                  className="surface card-lift group flex flex-col rounded-3xl p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="icon-tile">
                      <TagIcon name={tag.icon} className="h-5 w-5" />
                    </span>
                    <span className="chip">
                      {count} {count === 1 ? "server" : "servers"}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-xl font-extrabold transition-colors group-hover:text-primary">
                    {tag.name}
                  </h2>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-base-content/65">{tag.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary">
                    View {tag.name} servers
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
            {extraFromDb.map((entry) => (
              <Link
                key={entry.tag}
                href={`/servers?tags=${encodeURIComponent(entry.tag)}`}
                className="surface card-lift group flex flex-col rounded-3xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="icon-tile">
                    <TagIcon name="Sparkles" className="h-5 w-5" />
                  </span>
                  <span className="chip">{entry.count} servers</span>
                </div>
                <h2 className="mt-4 font-display text-xl font-extrabold capitalize transition-colors group-hover:text-primary">
                  {entry.tag.replaceAll("-", " ")}
                </h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-base-content/65">
                  Hytale communities tagged with “{entry.tag.replaceAll("-", " ")}”.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-primary">
                  View servers <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-base-content/50">
            {totalTagged} tag assignments across {stats.totalServers} listed servers. Looking for something specific?{" "}
            <Link href="/servers" className="font-bold text-primary hover:underline">
              Use the server directory
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
