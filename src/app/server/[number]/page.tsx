import type { Metadata } from "next";
import { ServerDetailView } from "@/app/server/_shared/detail";
import { buildServerMetadata } from "@/app/server/_shared/metadata";
import { getServerForMetadata, resolveServerDetail } from "@/app/server/_shared/resolve";

type Params = Promise<{ number: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { number } = await params;
  const server = await getServerForMetadata(number);
  if (!server) return { title: "Server not found" };
  return buildServerMetadata(server);
}

export default async function ServerDetailNumberPage({ params }: { params: Params }) {
  const { number } = await params;
  const server = await resolveServerDetail(number);
  return <ServerDetailView server={server} />;
}
