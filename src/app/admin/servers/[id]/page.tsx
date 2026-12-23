import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ServerForm } from "@/components/admin/server-form";
import { requireAdmin } from "@/lib/auth";
import { getAdminServerById } from "@/lib/data";

export default async function EditServerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("/admin/servers");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const server = await getAdminServerById(id);
  if (!server) notFound();

  return (
    <div>
      <AdminPageHeader
        title={`Edit ${server.name}`}
        description="Update listing details, uploaded or linked media, FAQ, tags, status fields and visibility. Changes are public as soon as you save."
      />
      <ServerForm server={server} />
    </div>
  );
}
