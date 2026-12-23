import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Flag, PageHero, RatingStars, ServerIcon } from "@/components/ui";
import { getDirectoryStats } from "@/lib/data";
import { formatCompact, formatNumber, serverPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hytale Servers by Version — Match Your Game Client",
  description:
    "Browse Hytale servers by game version. Pick a world running the same version as your client to avoid compatibility issues.",
};

export default async function VersionsPage() {
  const stats = await getDirectoryStats();

  return (
    <>
      <PageHero
        eyebrow="Compatibility first"
        title="Hytale Servers by Version"
        description="Hytale updates move quickly, and a server must match your game client. Choose your version below to see every compatible world, ranked by player votes."
        crumbs={[{ label: "Home", href: "/" }, { label: "Versions" }]}
      />

      <section className="section-pad !pt-8">
        <div className="section-shell grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="space-y-5">
            {stats.versions.length > 0 ? (
              stats.versions.map((version) => {
                const topServers = stats.servers.filter((server) => server.version === version.version).slice(0, 4);
                return (
                  <div key={version.version} className="surface overflow-hidden rounded-3xl">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-base-content/10 p-5 sm:px-6">
                      <div className="flex items-center gap-4">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/12 font-display text-sm font-extrabold text-primary">
                          {version.version.split(".").slice(0, 2).join(".")}
                        </span>
                        <div>
                          <h2 className="font-display text-2xl font-extrabold leading-tight">
                            Hytale Version {version.version}
                          </h2>
                          <p className="mt-0.5 text-xs font-semibold text-base-content/55">
                            {version.count} {version.count === 1 ? "server" : "servers"} · {formatNumber(version.players)} players online
                          </p>
                        </div>
                      </div>
                      <Link href={`/servers?version=${encodeURIComponent(version.version)}`} className="btn btn-primary btn-sm rounded-xl font-bold">
                        View all {version.count} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>

                    <div className="grid gap-2 p-4 sm:grid-cols-2 sm:p-5">
                      {topServers.map((server) => (
                        <Link
                          key={server.id}
                          href={serverPath(server)}
                          className="surface-soft card-lift group flex items-center gap-3 rounded-2xl p-3"
                        >
                          <ServerIcon server={server} size={46} className="rounded-xl" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-sm font-extrabold group-hover:text-primary">{server.name}</p>
                            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-base-content/55">
                              <Flag code={server.country_code} /> {server.country_name} · {formatNumber(server.players_online)} online
                            </p>
                            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-base-content/60">
                              {server.rating_count > 0 ? (
                                <>
                                  <RatingStars value={Number(server.rating_average)} size={11} />
                                  <b>{Number(server.rating_average).toFixed(1)}</b>
                                </>
                              ) : (
                                <span className="opacity-60">No ratings yet</span>
                              )}
                              <span className="opacity-50">· {formatCompact(server.monthly_votes)} votes this month</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="surface rounded-3xl p-10 text-center">
                <h2 className="font-display text-2xl font-bold">No version data yet</h2>
                <p className="mt-2 text-sm text-base-content/60">Servers will be grouped by version as soon as they are published.</p>
              </div>
            )}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-28">
            <div className="surface rounded-3xl p-5">
              <p className="eyebrow mb-2">Why version matters</p>
              <h2 className="font-display text-xl font-extrabold">Avoid the mismatch</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                If your client is newer or older than the server, you may be disconnected before the
                world loads. Always check the version badge on a listing before joining.
              </p>
              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-base-content/65">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Your Hytale launcher shows your installed client version.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  Most servers update within days of a new Hytale patch.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  The version filter in the server directory finds compatible worlds instantly.
                </li>
              </ul>
              <Link href="/servers" className="btn btn-primary btn-sm mt-4 w-full rounded-xl font-bold">
                Filter by version
              </Link>
            </div>
            {stats.versions.length > 0 && (
              <div className="surface-soft rounded-3xl p-5">
                <p className="eyebrow mb-2">All versions</p>
                <div className="flex flex-wrap gap-1.5">
                  {stats.versions.map((version) => (
                    <Link key={version.version} href={`/servers?version=${encodeURIComponent(version.version)}`} className="chip">
                      {version.version} <span className="opacity-55">{version.count}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
