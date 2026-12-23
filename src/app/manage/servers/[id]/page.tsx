import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OwnServerForm } from "@/components/own-server-form";
import { PageHero } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getOwnedServerById } from "@/lib/data";
import { hasSecretKey } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Edit Server",
  description: "Edit your Hytale server listing.",
};

export default async function EditOwnServerPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireUser("/manage/servers");
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();

  if (!hasSecretKey()) {
    return (
      <>
        <PageHero
          eyebrow="Server owner dashboard"
          title="Server listings are temporarily unavailable"
          description="Editing is unavailable right now. Please try again later."
          crumbs={[
            { label: "Home", href: "/" },
            { label: "My servers", href: "/manage/servers" },
            { label: "Edit server" },
          ]}
        />
        <section className="section-pad !pt-8">
          <div className="section-shell">
            <Link href="/manage/servers" className="btn btn-outline rounded-xl font-bold">
              Back to my servers
            </Link>
          </div>
        </section>
      </>
    );
  }

  const server = await getOwnedServerById(session.user.id, id);
  if (!server) notFound();

  return (
    <>
      <PageHero
        eyebrow="Server owner dashboard"
        title={`Edit ${server.name}`}
        description="Update your server listing, upload a banner and icon, build your FAQ, configure Votifier vote push and view your server API key. Version, status, player counts, max players and uptime are managed by the site. Changes are public as soon as you save them."
        crumbs={[
          { label: "Home", href: "/" },
          { label: "My servers", href: "/manage/servers" },
          { label: server.name },
        ]}
      />
      <section className="section-pad !pt-8">
        <div className="section-shell max-w-4xl">
          <OwnServerForm server={server} />
        </div>
      </section>
    </>
  );
}
