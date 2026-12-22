import { redirect } from "next/navigation";
import { getAllServersLite } from "@/lib/data";
import { serverPath } from "@/lib/utils";

export const metadata = {
  title: "Random Hytale Server",
  robots: { index: false, follow: false },
};

export default async function RandomServerPage() {
  const servers = await getAllServersLite();
  if (servers.length === 0) redirect("/servers");
  const pick = servers[Math.floor(Math.random() * servers.length)];
  redirect(serverPath(pick));
}
