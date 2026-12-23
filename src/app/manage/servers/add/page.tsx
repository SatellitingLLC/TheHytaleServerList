import type { Metadata } from "next";
import { OwnServerForm } from "@/components/own-server-form";
import { PageHero } from "@/components/ui";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Add a Server",
  description: "Add your Hytale server to the directory. Listings go live immediately.",
};

export default async function AddOwnServerPage() {
  await requireUser("/manage/servers/add");

  return (
    <>
      <PageHero
        eyebrow="Server owner dashboard"
        title="Add a server"
        description="Fill in your server details and publish the listing. It goes live immediately, and you can edit or remove it later."
        crumbs={[
          { label: "Home", href: "/" },
          { label: "My servers", href: "/manage/servers" },
          { label: "Add a server" },
        ]}
      />
      <section className="section-pad !pt-8">
        <div className="section-shell max-w-4xl">
          <OwnServerForm />
        </div>
      </section>
    </>
  );
}
