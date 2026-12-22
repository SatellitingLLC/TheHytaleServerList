import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Image as ImageIcon,
  MessageSquare,
  PlusCircle,
  Server,
  Star,
  Users,
  Vote,
} from "lucide-react";
import { AdminPageHeader, AdminStatCard } from "@/components/admin/admin-ui";
import { Flag, RatingStars, ServerIcon } from "@/components/ui";
import { getDashboardData } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { formatNumber, serverPath, timeAgo } from "@/lib/utils";

export default async function AdminOverviewPage() {
  await requireAdmin("/admin");
  const data = await getDashboardData();

  return (
    <div>
      <AdminPageHeader
        title="Overview"
        description="A live snapshot of The Hytale Server List. Everything here is backed by Supabase — changes you make are published immediately."
        actions={
          <>
            <Link href="/admin/servers/new" className="btn btn-primary btn-sm gap-1.5 rounded-xl font-bold">
              <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add server
            </Link>
            <Link href="/admin/blog/new" className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
              <FileText className="h-4 w-4" aria-hidden="true" /> New article
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AdminStatCard
          label="Published servers"
          value={formatNumber(data.publishedCount)}
          hint={`${data.onlineCount} online · ${data.serverCount - data.publishedCount} draft${data.serverCount - data.publishedCount === 1 ? "" : "s"}`}
          icon={<Server className="h-5 w-5" aria-hidden="true" />}
        />
        <AdminStatCard
          label="Votes this month"
          value={formatNumber(data.votesThisMonth)}
          hint="Resets automatically on the 1st"
          icon={<Vote className="h-5 w-5" aria-hidden="true" />}
        />
        <AdminStatCard
          label="Player reviews"
          value={formatNumber(data.reviewCount)}
          hint="Community ratings across all servers"
          icon={<MessageSquare className="h-5 w-5" aria-hidden="true" />}
        />
        <AdminStatCard
          label="Blog articles"
          value={formatNumber(data.postCount)}
          hint={`${data.draftCount} draft${data.draftCount === 1 ? "" : "s"} · admin-authored only`}
          icon={<FileText className="h-5 w-5" aria-hidden="true" />}
        />
        <AdminStatCard
          label="Media assets"
          value={formatNumber(data.mediaCount)}
          hint="Banners, icons, wallpapers, promos"
          icon={<ImageIcon className="h-5 w-5" aria-hidden="true" />}
        />
        <AdminStatCard
          label="Registered users"
          value={formatNumber(data.userCount)}
          hint="Player accounts with Supabase Auth"
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className="surface overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between gap-3 border-b border-base-content/10 px-5 py-4">
            <div>
              <p className="eyebrow mb-0.5">Leaderboard</p>
              <h2 className="font-display text-xl font-extrabold">Top servers this month</h2>
            </div>
            <Link href="/admin/servers" className="btn btn-ghost btn-xs gap-1 rounded-lg font-bold text-primary">
              All servers <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                  <th>#</th>
                  <th>Server</th>
                  <th>Status</th>
                  <th className="text-right">Players</th>
                  <th className="text-right">Votes</th>
                  <th className="text-right">Rating</th>
                </tr>
              </thead>
              <tbody>
                {data.topServers.map((server, index) => (
                  <tr key={server.id} className="table-row-hover">
                    <td className="font-display font-extrabold text-base-content/50">{index + 1}</td>
                    <td>
                      <Link href={serverPath(server)} className="flex items-center gap-2.5 hover:text-primary">
                        <ServerIcon server={server} size={34} rounded="rounded-lg" />
                        <span className="min-w-0">
                          <span className="block max-w-[11rem] truncate font-bold">{server.name}</span>
                          <span className="flex items-center gap-1.5 text-[11px] text-base-content/50">
                            <Flag code={server.country_code} /> {server.version}
                            {!server.published && <span className="badge badge-warning badge-xs font-bold">Draft</span>}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${server.status === "online" ? "text-emerald-500" : "text-base-content/50"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${server.status === "online" ? "bg-emerald-500" : "bg-current"}`} />
                        {server.status === "online" ? "Online" : "Offline"}
                      </span>
                    </td>
                    <td className="text-right text-xs font-semibold">{formatNumber(server.players_online)}</td>
                    <td className="text-right text-xs font-extrabold">{formatNumber(server.monthly_votes)}</td>
                    <td className="text-right text-xs font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-[var(--brand-gold)]" fill="currentColor" aria-hidden="true" />
                        {Number(server.rating_average).toFixed(1)}
                      </span>
                    </td>
                  </tr>
                ))}
                {data.topServers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-base-content/55">
                      No servers yet. Add the first one to get started.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6">
          <section className="surface rounded-3xl p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow mb-0.5">Latest feedback</p>
                <h2 className="font-display text-xl font-extrabold">Recent reviews</h2>
              </div>
              <span className="icon-tile h-9 w-9 rounded-xl">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            {data.recentReviews.length > 0 ? (
              <ul className="space-y-3">
                {data.recentReviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-base-content/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-extrabold">{review.author_name}</span>
                      <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-base-content/60">
                        <RatingStars value={review.rating} size={11} /> {review.rating}.0
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-base-content/60">{review.body}</p>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-base-content/45">
                      {review.server_number != null && review.server_slug ? (
                        <Link
                          href={`${serverPath({ server_number: review.server_number, slug: review.server_slug })}#reviews`}
                          className="truncate font-bold text-primary hover:underline"
                        >
                          {review.server_name ?? "Unknown server"}
                        </Link>
                      ) : (
                        <span className="truncate font-bold text-base-content/60">{review.server_name ?? "Unknown server"}</span>
                      )}
                      <span className="shrink-0">{timeAgo(review.created_at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-base-content/55">No reviews yet.</p>
            )}
          </section>

          <section className="surface rounded-3xl p-5">
            <p className="eyebrow mb-0.5">Shortcuts</p>
            <h2 className="font-display text-xl font-extrabold">Quick actions</h2>
            <div className="mt-4 grid gap-2">
              <Link href="/admin/servers/new" className="btn btn-primary btn-sm justify-start gap-2 rounded-xl font-bold">
                <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add a new server
              </Link>
              <Link href="/admin/blog/new" className="btn btn-outline btn-sm justify-start gap-2 rounded-xl font-bold">
                <FileText className="h-4 w-4" aria-hidden="true" /> Write a blog article
              </Link>
              <Link href="/admin/media" className="btn btn-outline btn-sm justify-start gap-2 rounded-xl font-bold">
                <ImageIcon className="h-4 w-4" aria-hidden="true" /> Manage the media kit
              </Link>
              <Link href="/admin/users" className="btn btn-ghost btn-sm justify-start gap-2 rounded-xl font-bold">
                <Users className="h-4 w-4" aria-hidden="true" /> Review users &amp; roles
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
