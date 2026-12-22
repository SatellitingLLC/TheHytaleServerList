import type { Metadata } from "next";
import { buildServerVoteMetadata } from "@/app/server/_shared/metadata";
import { getServerForMetadata, resolveServerVote } from "@/app/server/_shared/resolve";
import { ServerVoteView } from "@/app/server/_shared/vote";

type Params = Promise<{ number: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { number } = await params;
  const server = await getServerForMetadata(number);
  if (!server) return { title: "Server not found" };
  return buildServerVoteMetadata(server);
}

export default async function ServerVotePage({ params }: { params: Params }) {
  const { number, slug } = await params;
  const server = await resolveServerVote(number, slug);
  return <ServerVoteView server={server} />;
}
