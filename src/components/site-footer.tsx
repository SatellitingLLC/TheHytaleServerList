import Link from "next/link";
import { ArrowUpRight, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/logo";
import { GAMEMODES, SITE_EMAIL, SUBMISSIONS_EMAIL } from "@/lib/constants";

const exploreLinks = [
  { href: "/servers", label: "Top Voted Servers" },
  { href: "/servers?sort=players", label: "Most Played Servers" },
  { href: "/servers?sort=newest", label: "Newest Servers" },
  { href: "/servers?sort=updated", label: "Recently Updated" },
  { href: "/servers", label: "Advanced Search" },
  { href: "/servers/random", label: "Random Server" },
  { href: "/your-server", label: "List Your Server" },
];

const directoryLinks = [
  { href: "/gamemode", label: "All Gamemodes" },
  { href: "/countries", label: "Servers by Country" },
  { href: "/versions", label: "Servers by Version" },
  { href: "/tags", label: "Servers by Tag" },
  { href: "/blog", label: "Blog & News" },
  { href: "/media", label: "Media Kit" },
  { href: "/stats", label: "Network Statistics" },
];

const resourceLinks = [
  { href: "/help", label: "Help & FAQ" },
  { href: "/help/api", label: "API Documentation" },
  { href: "/votifier-setup", label: "Votifier Setup" },
  { href: "/hosting", label: "Server Hosting" },
  { href: "/hytale", label: "About Hytale" },
  { href: "/about", label: "About Us" },
  { href: "/partners", label: "Partners" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-base-content/10 bg-base-200/50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
      <div className="section-shell pb-10 pt-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-base-content/65">
              A community-run directory of Hytale multiplayer servers. Server owners add and manage
              their own listings, while a small team moderates the directory. Browse by gamemode,
              version and country, compare votes and reviews, and vote for the servers you play on.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip">
                <Sparkles className="h-3.5 w-3.5 text-[var(--brand-gold)]" aria-hidden="true" /> Independent fan directory
              </span>
              <span className="chip">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--brand-teal)]" aria-hidden="true" /> Owner-managed listings
              </span>
            </div>
            <div className="mt-6 space-y-2 text-sm">
              <a href={`mailto:${SUBMISSIONS_EMAIL}`} className="flex items-center gap-2 text-base-content/70 transition hover:text-primary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Listing corrections: {SUBMISSIONS_EMAIL}</span>
              </a>
              <a href={`mailto:${SITE_EMAIL}`} className="flex items-center gap-2 text-base-content/70 transition hover:text-primary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>General enquiries: {SITE_EMAIL}</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-base-content/65">Explore</h3>
              <ul className="space-y-2">
                {exploreLinks.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <Link href={link.href} className="text-sm text-base-content/70 transition hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-base-content/65">Gamemodes</h3>
              <ul className="space-y-2">
                {GAMEMODES.slice(0, 8).map((mode) => (
                  <li key={mode.slug}>
                    <Link href={`/servers?tags=${mode.slug}`} className="text-sm text-base-content/70 transition hover:text-primary">
                      {mode.name} Servers
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/gamemode" className="text-sm font-bold text-primary transition hover:opacity-80">
                    All gamemodes →
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-base-content/65">Directory</h3>
              <ul className="space-y-2">
                {directoryLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-base-content/70 transition hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-base-content/65">Resources</h3>
              <ul className="space-y-2">
                {resourceLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-base-content/70 transition hover:text-primary">
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="https://hytale.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-base-content/70 transition hover:text-primary"
                  >
                    Hytale.com <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="divider-glow my-8" />

        <div className="flex flex-col gap-4 text-xs leading-relaxed text-base-content/65 lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-3xl">
            Hytale and associated Hytale images are copyright of Hypixel Studios. The Hytale Server
            List is not an official Hytale service and is not approved by or associated with Hypixel
            Studios. Server names, banners and icons belong to their respective communities.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 whitespace-nowrap">
            <Link href="/privacy" className="transition hover:text-primary">Privacy Policy</Link>
            <Link href="/terms" className="transition hover:text-primary">Terms of Service</Link>
            <Link href="/legal" className="transition hover:text-primary">Legal Notice</Link>
            <span>© {new Date().getFullYear()} The Hytale Server List</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
