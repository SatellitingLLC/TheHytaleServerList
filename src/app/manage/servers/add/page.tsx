import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export default async function ManageAddServerPage() {
  await requireAdmin("/admin/servers/new");
  redirect("/admin/servers/new");
}
