import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function ManageRedirectPage() {
  await requireUser("/manage/servers");
  redirect("/manage/servers");
}
