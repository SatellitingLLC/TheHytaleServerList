import type { Metadata } from "next";
import { ServerDetailView } from "@/app/server/_shared/detail";
import { buildServerMetadata } from "@/app/server/_shared/metadata";
import { getServerForMetadata, resolveServerDetail } from "@/app/server/_shared/resolve";

type Params = Promise<{ number: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { number } = await params;
  const server = await getServerForMetadata(number);
  if (!server) return { title: "Server not found" };
  return buildServerMetadata(server);
}

export default async function ServerDetailPage({ params }: { params: Params }) {
  const { number, slug } = await params;
  const server = await resolveServerDetail(number, slug);
  return <ServerDetailView server={server} />;
}
