import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export default async function ManageServersPage() {
  await requireAdmin("/admin/servers");
  redirect("/admin/servers");
}
