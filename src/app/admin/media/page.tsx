import Link from "next/link";
import { Download, ExternalLink, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { deleteMediaAssetAction } from "@/app/actions/media";
import { AdminNotice, AdminPageHeader } from "@/components/admin/admin-ui";
import { MediaForm } from "@/components/admin/media-form";
import { ConfirmButton } from "@/components/confirm-button";
import { getMediaAssetById, getMediaAssets } from "@/lib/data";
import { MEDIA_TYPES } from "@/lib/constants";
import { requireAdmin } from "@/lib/auth";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { formatDate, formatNumber } from "@/lib/utils";

export default async function AdminMediaPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin("/admin/media");
  const sp = await searchParams;
  const editId = firstParam(sp.edit);
  const saved = firstParam(sp.saved);
  const deleted = firstParam(sp.deleted);

  const [assets, editingAsset] = await Promise.all([
    getMediaAssets(),
    editId ? getMediaAssetById(editId) : Promise.resolve(null),
  ]);

  const totalDownloads = assets.reduce((sum, asset) => sum + asset.downloads, 0);

  return (
    <div>
      <AdminPageHeader
        title="Media kit"
        description={`${assets.length} promotional assets · ${formatNumber(totalDownloads)} downloads. Upload banners, icons, wallpapers and promo cards for the community.`}
        actions={
          editingAsset ? (
            <Link href="/admin/media" className="btn btn-primary btn-sm gap-1.5 rounded-xl font-bold">
              <PlusCircle className="h-4 w-4" aria-hidden="true" /> New asset
            </Link>
          ) : (
            <Link href="/media" target="_blank" className="btn btn-outline btn-sm gap-1.5 rounded-xl font-bold">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> View public gallery
            </Link>
          )
        }
      />

      {saved === "created" && <AdminNotice>Media asset added to the gallery.</AdminNotice>}
      {saved === "updated" && <AdminNotice>Media asset updated.</AdminNotice>}
      {deleted === "1" && <AdminNotice>Media asset deleted.</AdminNotice>}

      <div className="grid items-start gap-6 xl:grid-cols-[22.5rem_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-28">
          <MediaForm key={editingAsset?.id ?? "new"} asset={editingAsset} />
        </div>

        <div className="min-w-0 space-y-3">
          {assets.length === 0 && (
            <div className="surface rounded-3xl p-10 text-center text-sm text-base-content/55">
              No media assets yet. Add the first one using the form.
            </div>
          )}

          {assets.map((asset) => {
            const typeInfo = MEDIA_TYPES.find((item) => item.value === asset.type);
            return (
              <article
                key={asset.id}
                className={`surface flex flex-col gap-4 rounded-2xl p-3.5 sm:flex-row sm:items-center ${editingAsset?.id === asset.id ? "border-primary/50" : ""}`}
              >
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-base-200/60 sm:h-24 sm:w-40">
                  <img
                    src={asset.thumbnail_url || asset.url}
                    alt={asset.title}
                    className={asset.type === "icon" ? "h-full w-full object-contain p-2" : "h-full w-full object-cover"}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="chip border-primary/30 bg-primary/10 text-primary">{typeInfo?.singular ?? asset.type}</span>
                    {asset.featured && <span className="chip border-[var(--brand-gold)]/40 text-[var(--brand-gold)]">★ Featured</span>}
                    <span className="text-[11px] text-base-content/45">{formatDate(asset.created_at)}</span>
                  </div>
                  <h2 className="mt-1.5 truncate font-display text-lg font-extrabold">{asset.title}</h2>
                  <p className="line-clamp-1 text-xs text-base-content/55">{asset.description || "No description."}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-base-content/45">
                    {asset.width && asset.height && <span>{asset.width}×{asset.height}</span>}
                    <span>{asset.file_size ? `${(asset.file_size / 1024).toFixed(0)} KB` : "External / site asset"}</span>
                    <span className="inline-flex items-center gap-1">
                      <Download className="h-3 w-3" aria-hidden="true" /> {formatNumber(asset.downloads)} downloads
                    </span>
                    {asset.tags.length > 0 && <span className="truncate">#{asset.tags.slice(0, 3).join(" #")}</span>}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Link href={`/media`} target="_blank" className="btn btn-ghost btn-xs btn-square rounded-lg" title="Open public gallery" aria-label={`Open gallery for ${asset.title}`}>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link href={`/admin/media?edit=${asset.id}`} className="btn btn-outline btn-xs gap-1 rounded-lg font-bold">
                    <Pencil className="h-3 w-3" aria-hidden="true" /> Edit
                  </Link>
                  <form action={deleteMediaAssetAction}>
                    <input type="hidden" name="id" value={asset.id} />
                    <ConfirmButton
                      message={`Delete “${asset.title}” from the media kit? This cannot be undone.`}
                      className="btn btn-ghost btn-xs btn-square rounded-lg text-error"
                      title="Delete asset"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="sr-only"> media asset {asset.title}</span>
                    </ConfirmButton>
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
