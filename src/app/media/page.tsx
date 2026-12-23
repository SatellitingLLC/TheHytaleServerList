import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Image as ImageIcon, Share2, Sparkles } from "lucide-react";
import { AdminMediaManageLink } from "@/components/admin-quick-links";
import { MediaGallery } from "@/components/media-gallery";
import { PageHero } from "@/components/ui";
import { getMediaAssets } from "@/lib/data";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-static";
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Media Kit — Banners, Icons, Wallpapers & Promo Art",
  description:
    "Free banners, icons, wallpapers, and promotional graphics for The Hytale Server List. Use them to promote your Hytale server or community.",
};

export default async function MediaPage() {
  const assets = await getMediaAssets();
  const totalDownloads = assets.reduce((sum, asset) => sum + asset.downloads, 0);

  return (
    <>
      <PageHero
        eyebrow="Media kit"
        title="Media & Brand Assets"
        description="Download banners, icons, wallpapers, and promotional graphics for The Hytale Server List. Use them on your server page, Discord, or social media to let people know your community is listed here."
        crumbs={[{ label: "Home", href: "/" }, { label: "Media" }]}
        aside={
          <div className="surface flex items-center gap-5 rounded-3xl p-4 pr-6">
            <span className="icon-tile h-12 w-12 rounded-2xl">
              <ImageIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-3xl font-extrabold leading-none">{assets.length}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-base-content/50">Assets · {formatNumber(totalDownloads)} downloads</p>
            </div>
            <AdminMediaManageLink />
          </div>
        }
      />

      <section className="section-pad !pt-10">
        <div className="section-shell">
          <MediaGallery assets={assets} />

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            <div className="surface rounded-3xl p-6">
              <span className="icon-tile mb-4">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-extrabold">Free to use</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                Use these assets on your server page, Discord, forum signature, video thumbnail, or
                social profile to show that your community is listed on The Hytale Server List.
              </p>
            </div>
            <div className="surface rounded-3xl p-6">
              <span className="icon-tile mb-4">
                <Share2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-extrabold">Link back when possible</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                If you share an asset publicly, link back to{" "}
                <Link href="/" className="font-bold text-base-content hover:underline">The Hytale Server List</Link>.
                It helps other players find the directory. Please don&apos;t sell the artwork or claim it as your own.
              </p>
            </div>
            <div className="surface rounded-3xl p-6">
              <span className="icon-tile mb-4">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-extrabold">Need something custom?</h2>
              <p className="mt-2 text-sm leading-relaxed text-base-content/65">
                Listed server owners can ask the team about co-branded banners or featured
                spotlights through the{" "}
                <Link href="/about" className="font-bold text-primary hover:underline">
                  about page
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="surface-soft mt-6 rounded-3xl p-6 text-xs leading-relaxed text-base-content/55">
            <b className="text-base-content/75">Usage note:</b> Hytale and associated Hytale images are
            copyright of Hypixel Studios. The Hytale Server List is an independent fan project and is
            not affiliated with or endorsed by Hypixel Studios. Assets in this kit may be used to
            promote Hytale servers and communities; they may not be resold or used to imply official
            Hytale endorsement.
          </div>
        </div>
      </section>
    </>
  );
}
