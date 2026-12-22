import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Wifi } from "lucide-react";
import { Flag, PageHero } from "@/components/ui";
import { getDirectoryStats } from "@/lib/data";
import { countryToSlug, formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hytale Servers by Country — Find Low-Latency Worlds",
  description:
    "Browse Hytale servers by country and region. Pick a world hosted near you for lower latency and a community in your timezone.",
};

export default async function CountriesPage() {
  const stats = await getDirectoryStats();

  return (
    <>
      <PageHero
        eyebrow="Find a local world"
        title="Hytale Servers by Country"
        description="A server hosted near you means smoother combat, faster building and players online when you are. Browse the directory by location to find a world close to home."
        crumbs={[{ label: "Home", href: "/" }, { label: "Countries" }]}
        aside={
          <div className="surface flex items-center gap-4 rounded-3xl p-4 pr-6">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary">
              <Wifi className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{stats.countries.length}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">Countries & regions</p>
            </div>
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          {stats.countries.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stats.countries.map((country) => (
                <Link
                  key={country.code}
                  href={`/country/${countryToSlug(country.name)}`}
                  className="surface card-lift group flex flex-col rounded-3xl p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-base-content/10 bg-base-200/70">
                        <Flag code={country.code} className="h-7 w-10 rounded-md" />
                      </span>
                      <div>
                        <h2 className="font-display text-xl font-extrabold leading-tight transition-colors group-hover:text-primary">
                          {country.name}
                        </h2>
                        <p className="mt-0.5 text-xs font-semibold text-base-content/50">{country.code}</p>
                      </div>
                    </div>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-base-content/5 text-base-content/45 transition-all group-hover:bg-primary/15 group-hover:text-primary">
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-4 flex items-center gap-4 border-t border-base-content/10 pt-4 text-xs">
                    <span>
                      <b className="font-display text-xl text-base-content">{country.count}</b>{" "}
                      <span className="text-base-content/55">{country.count === 1 ? "server" : "servers"}</span>
                    </span>
                    <span className="h-4 w-px bg-base-content/10" />
                    <span>
                      <b className="font-display text-xl text-base-content">{formatNumber(country.players)}</b>{" "}
                      <span className="text-base-content/55">players online</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="surface rounded-3xl p-10 text-center">
              <h2 className="font-display text-2xl font-bold">No countries to show yet</h2>
              <p className="mt-2 text-sm text-base-content/60">Countries appear here as soon as servers are listed.</p>
            </div>
          )}

          <div className="surface-soft mt-10 flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="font-display text-xl font-extrabold">Don&apos;t see your region?</h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/65">
                You can still filter by other criteria — latency depends on the specific host and route,
                not just the country. Try sorting by most played or checking a server&apos;s website for
                its exact datacentre location.
              </p>
            </div>
            <Link href="/find" className="btn btn-outline btn-sm shrink-0 rounded-xl font-bold">
              Open advanced search
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
