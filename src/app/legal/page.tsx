import type { Metadata } from "next";
import Link from "next/link";
import { Markdown } from "@/components/markdown";
import { PageHero } from "@/components/ui";
import { SITE_EMAIL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Legal Notice",
  description: "Trademark, copyright and independence notices for The Hytale Server List.",
};

const CONTENT = `
## Independence notice

**The Hytale Server List is not an official Hytale service.** It is not approved by, sponsored by or associated with Hypixel Studios. "Hytale" and associated Hytale names, images and marks are the property of Hypixel Studios. We reference them only to describe the game our community directory is built around.

## Content ownership

- Site design, original copy, the Media Kit assets and original code are © ${new Date().getFullYear()} The Hytale Server List.
- Server names, banners, icons, descriptions and external links belong to their respective server owners and are displayed to describe and promote those communities.
- Blog articles are written by our admin team and remain the property of The Hytale Server List.
- Player reviews belong to their authors and are displayed under the licence described in our [Terms of Service](/terms).

If you are a rights holder and believe a listing or asset infringes your rights, email [${SITE_EMAIL}](mailto:${SITE_EMAIL}) with the relevant URL and details. We will review and act promptly.

## Media kit usage

Assets in our [Media Kit](/media) may be downloaded and used free of charge to promote Hytale servers and communities, provided you do not sell them, alter them to misrepresent the site or imply official Hytale endorsement. When possible, link back to the directory.

## External links

Links to third-party websites, stores, Discord servers and hosting providers are provided for convenience. We are not responsible for their content, availability or privacy practices.

## Contact

Legal and takedown enquiries: [${SITE_EMAIL}](mailto:${SITE_EMAIL}).

See also: [Privacy Policy](/privacy) · [Terms of Service](/terms).
`;

export default function LegalPage() {
  return (
    <>
      <PageHero
        size="sm"
        eyebrow="Legal"
        title="Legal Notice"
        description="Trademarks, copyright, independence and media usage."
        crumbs={[{ label: "Home", href: "/" }, { label: "Legal Notice" }]}
      />
      <section className="section-pad !pt-8">
        <div className="section-shell max-w-4xl">
          <div className="surface rounded-[2rem] p-6 sm:p-10">
            <Markdown content={CONTENT} />
            <div className="mt-8 flex flex-wrap gap-2 border-t border-base-content/10 pt-6">
              <Link href="/privacy" className="btn btn-outline btn-sm rounded-xl font-bold">Privacy Policy</Link>
              <Link href="/terms" className="btn btn-outline btn-sm rounded-xl font-bold">Terms of Service</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
