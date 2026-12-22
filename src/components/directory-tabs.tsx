import Link from "next/link";
import { Clock, Flame, Shuffle, SlidersHorizontal, Sparkles, Star } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/servers", label: "Top Voted", icon: Star, key: "top" },
  { href: "/servers/players", label: "Most Played", icon: Flame, key: "players" },
  { href: "/servers/latest", label: "Newest", icon: Sparkles, key: "latest" },
  { href: "/servers/updated", label: "Recently Updated", icon: Clock, key: "updated" },
  { href: "/find", label: "Advanced Search", icon: SlidersHorizontal, key: "find" },
  { href: "/servers/random", label: "Random", icon: Shuffle, key: "random" },
];

export function DirectoryTabs({ active }: { active: string }) {
  return (
    <nav
      aria-label="Server directory views"
      className="surface-soft thin-scroll flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl p-1.5"
    >
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-bold transition-colors",
              isActive
                ? "bg-primary text-primary-content shadow-[0_10px_22px_-14px_var(--color-primary)]"
                : "text-base-content/65 hover:bg-base-content/6 hover:text-base-content",
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <tab.icon className="h-4 w-4" aria-hidden="true" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
