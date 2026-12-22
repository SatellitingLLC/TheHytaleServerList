import Link from "next/link";
import { ExternalLink, Pencil, PlusCircle, Search, Star, Trash2 } from "lucide-react";
import { deleteServerAction } from "@/app/actions/servers";
import { AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";
import { Flag, ServerIcon } from "@/components/ui";
import { getAllServersAdmin } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { tagLabel } from "@/lib/constants";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { formatNumber, serverPath, timeAgo } from "@/lib/utils";

export default async function AdminServersPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin("/admin/servers");
  const sp = await searchParams;
  const saved = firstParam(sp.saved);
  const deleted = firstParam(sp.deleted);
  const q = firstParam(sp.q).trim().toLowerCase();
  const servers = await getAllServersAdmin();
  const filtered = q
    ? servers.filter((server) => `${server.name} ${server.slug} ${server.ip} ${server.server_number}`.toLowerCase().includes(q))
    : servers;

  return (
    <div>
      <AdminPageHeader
        title="Servers"
        description={`${servers.length} listings in the database. Add, edit, publish or remove Hytale servers — every change goes live instantly.`}
        actions={
          <Link href="/admin/servers/new" className="btn btn-primary btn-sm gap-1.5 rounded-xl font-bold">
            <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add server
          </Link>
        }
      />

      {saved === "created" && <AdminNotice>Server created and saved.</AdminNotice>}
      {saved === "updated" && <AdminNotice>Server changes saved.</AdminNotice>}
      {deleted === "1" && <AdminNotice>Server deleted.</AdminNotice>}

      <div className="surface-soft mb-4 rounded-2xl p-3">
        <form action="/admin/servers" method="get" className="flex flex-col gap-2 sm:flex-row">
          <label className="input input-bordered flex flex-1 items-center gap-2 rounded-xl">
            <Search className="h-4 w-4 opacity-45" aria-hidden="true" />
            <span className="sr-only">Search servers</span>
            <input type="search" name="q" defaultValue={q} placeholder="Filter by name, slug, number or IP…" className="grow bg-transparent text-sm outline-none" />
          </label>
          <button type="submit" className="btn btn-primary rounded-xl px-5 font-bold">
            Filter
          </button>
          {q && (
            <Link href="/admin/servers" className="btn btn-ghost rounded-xl font-bold">
              Clear
            </Link>
          )}
        </form>
      </div>

      <div className="surface overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                <th>Server</th>
                <th className="hidden 2xl:table-cell">Tags</th>
                <th>Status</th>
                <th className="hidden sm:table-cell text-right">Players</th>
                <th className="text-right">Votes (mo / all)</th>
                <th className="hidden 2xl:table-cell text-right">Rating</th>
                <th>Flags</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((server) => (
                <tr key={server.id} className="table-row-hover align-top">
                  <td className="min-w-[13rem]">
                    <div className="flex items-center gap-2.5">
                      <ServerIcon server={server} size={38} rounded="rounded-lg" />
                      <div className="min-w-0">
                        <Link href={serverPath(server)} className="block max-w-[12rem] truncate font-bold hover:text-primary">
                          {server.name}
                        </Link>
                        <p className="max-w-[12rem] truncate font-mono text-[11px] text-base-content/50">
                          #{server.server_number} · /{server.slug} · {server.ip}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-base-content/45">
                          <Flag code={server.country_code} /> {server.country_name} · v{server.version} · updated {timeAgo(server.updated_at)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden 2xl:table-cell">
                    <div className="flex max-w-[13rem] flex-wrap gap-1">
                      {server.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="chip !px-2 !py-0.5 !text-[10px]">{tagLabel(tag)}</span>
                      ))}
                      {server.tags.length > 3 && <span className="chip !px-2 !py-0.5 !text-[10px]">+{server.tags.length - 3}</span>}
                    </div>
                  </td>
                  <td>
                    <div className="flex flex-col items-start gap-1">
                      <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${server.status === "online" ? "text-emerald-500" : "text-base-content/50"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${server.status === "online" ? "bg-emerald-500" : "bg-current"}`} />
                        {server.status === "online" ? "Online" : "Offline"}
                      </span>
                      <span className={`badge badge-xs font-bold ${server.published ? "badge-success" : "badge-warning"}`}>
                        {server.published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </td>
                  <td className="hidden sm:table-cell text-right text-xs font-semibold">
                    {formatNumber(server.players_online)} / {formatNumber(server.max_players)}
                  </td>
                  <td className="text-right text-xs font-bold whitespace-nowrap">
                    {formatNumber(server.monthly_votes)} <span className="font-normal text-base-content/45">/ {formatNumber(server.total_votes)}</span>
                  </td>
                  <td className="hidden 2xl:table-cell text-right text-xs font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3 w-3 text-[var(--brand-gold)]" fill="currentColor" aria-hidden="true" />
                      {Number(server.rating_average).toFixed(1)} <span className="font-normal text-base-content/45">({server.rating_count})</span>
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-col gap-1">
                      {server.featured && <span className="badge badge-sm badge-outline font-bold">Featured</span>}
                      {server.sponsored && <span className="badge badge-secondary badge-sm font-bold">Sponsored</span>}
                      {!server.featured && !server.sponsored && <span className="text-[11px] text-base-content/35">—</span>}
                    </div>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={serverPath(server)} target="_blank" className="btn btn-ghost btn-xs btn-square rounded-lg" title="View live page" aria-label={`View ${server.name}`}>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      <Link href={`/admin/servers/${server.id}`} className="btn btn-outline btn-xs gap-1 rounded-lg font-bold">
                        <Pencil className="h-3 w-3" aria-hidden="true" /> Edit
                      </Link>
                      <form action={deleteServerAction}>
                        <input type="hidden" name="id" value={server.id} />
                        <input type="hidden" name="path" value={serverPath(server)} />
                        <ConfirmButton
                          message={`Delete ${server.name}? This also removes its reviews, votes and favourites. This cannot be undone.`}
                          className="btn btn-ghost btn-xs btn-square rounded-lg text-error"
                          title="Delete server"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only"> server {server.name}</span>
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-base-content/55">
                    {q ? `No servers match “${q}”.` : "No servers yet. Add your first listing."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
