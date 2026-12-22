import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

export default async function ManageRedirectPage() {
  await requireAdmin("/admin/servers");
  redirect("/admin/servers");
}
