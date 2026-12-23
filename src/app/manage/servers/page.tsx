import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil, PlusCircle, Server, Trash2 } from "lucide-react";
import { deleteOwnServerAction } from "@/app/actions/own-servers";
import { ConfirmButton } from "@/components/confirm-button";
import { EmptyState, Flag, PageHero, ServerIcon } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { tagLabel } from "@/lib/constants";
import { getOwnedServers } from "@/lib/data";
import { hasSecretKey } from "@/lib/supabase/admin";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { formatDate, serverPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Servers",
  description: "Add and manage your Hytale server listings.",
};

export default async function ManageServersPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const session = await requireUser("/manage/servers");
  const sp = await searchParams;
  const saved = firstParam(sp.saved);
  const deleted = firstParam(sp.deleted);
  const error = firstParam(sp.error);
  const listingsAvailable = hasSecretKey();
  const servers = listingsAvailable ? await getOwnedServers(session.user.id) : [];

  return (
    <>
      <PageHero
        eyebrow="Server owner dashboard"
        title="My servers"
        description="Add and manage your Hytale server listings. Changes go live as soon as you save them."
        crumbs={[{ label: "Home", href: "/" }, { label: "My servers" }]}
        aside={
          <Link href="/manage/servers/add" className="btn btn-primary rounded-xl gap-2 font-bold">
            <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add a server
          </Link>
        }
      />

      <section className="section-pad !pt-8">
        <div className="section-shell">
          {saved === "created" && (
            <div className="alert alert-success mb-6 rounded-2xl text-sm" role="status">
              <span>Your server is live and listed in the directory.</span>
            </div>
          )}
          {saved === "updated" && (
            <div className="alert alert-success mb-6 rounded-2xl text-sm" role="status">
              <span>Your server listing has been updated.</span>
            </div>
          )}
          {deleted === "1" && (
            <div className="alert alert-success mb-6 rounded-2xl text-sm" role="status">
              <span>Your server listing has been removed.</span>
            </div>
          )}
          {error === "not-found" && (
            <div className="alert alert-error mb-6 rounded-2xl text-sm" role="alert">
              <span>That server listing could not be found on your account.</span>
            </div>
          )}
          {error === "delete-failed" && (
            <div className="alert alert-error mb-6 rounded-2xl text-sm" role="alert">
              <span>Could not remove that listing right now. Please try again.</span>
            </div>
          )}
          {(error === "unavailable" || !listingsAvailable) && (
            <div className="alert alert-error mb-6 rounded-2xl text-sm" role="alert">
              <span>Server listings are temporarily unavailable. Please try again later.</span>
            </div>
          )}

          {servers.length > 0 ? (
            <div className="space-y-4">
              {servers.map((server) => (
                <article key={server.id} className="surface rounded-3xl p-5 sm:p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <ServerIcon server={server} size={56} className="rounded-2xl" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={serverPath(server)} className="font-display text-xl font-extrabold hover:text-primary">
                            {server.name}
                          </Link>
                          <span className={`badge badge-sm font-bold ${server.published ? "badge-success" : "badge-warning"}`}>
                            {server.published ? "Published" : "Unpublished"}
                          </span>
                          <span className={`badge badge-sm font-bold ${server.status === "online" ? "badge-primary" : "badge-ghost"}`}>
                            {server.status === "online" ? "Online" : "Offline"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-base-content/60">{server.tagline}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-base-content/55">
                          <span className="font-mono">{server.ip}{server.port ? `:${server.port}` : ""}</span>
                          <span className="inline-flex items-center gap-1">
                            <Flag code={server.country_code} /> {server.country_name}
                          </span>
                          <span>v{server.version}</span>
                          <span>{server.tags.map(tagLabel).join(" · ")}</span>
                          <span>Added {formatDate(server.created_at)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link href={serverPath(server)} target="_blank" className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> View
                      </Link>
                      <Link href={`/manage/servers/${server.id}`} className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                      </Link>
                      <form action={deleteOwnServerAction}>
                        <input type="hidden" name="id" value={server.id} />
                        <ConfirmButton
                          message={`Remove ${server.name}? This deletes its reviews, votes and favourites and cannot be undone.`}
                          className="btn btn-ghost btn-sm gap-1.5 rounded-xl font-bold text-error"
                          title="Remove server"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Server className="h-5 w-5" aria-hidden="true" />}
              title="You haven't added a server yet"
              description="Add your Hytale server and it will go live in the directory right away. You can edit or remove it at any time."
              action={
                <Link href="/manage/servers/add" className="btn btn-primary btn-sm rounded-xl gap-1.5 font-bold">
                  <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add your server
                </Link>
              }
            />
          )}

          <div className="surface-soft mt-6 rounded-2xl p-5 text-xs leading-relaxed text-base-content/65">
            Open a listing&apos;s <b>Edit</b> page to configure{" "}
            <Link href="/votifier-setup" className="font-bold text-primary hover:underline">
              Votifier vote push
            </Link>{" "}
            or copy its API key for the optional{" "}
            <Link href="/help/api" className="font-bold text-primary hover:underline">
              HTTP pull/claim API
            </Link>
            . Pick one reward path per server and don&apos;t enable both.
          </div>
        </div>
      </section>
    </>
  );
}
