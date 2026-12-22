import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Most Played Hytale Servers",
  description:
    "The most active Hytale servers right now, ranked by live player count. See where players are gathering and join them in Orbis.",
};

export default async function MostPlayedPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  return (
    <ServerBrowseView
      tab="players"
      title="Most Played Hytale Servers"
      eyebrow="Busy right now"
      description="These are the most active worlds in the directory, ordered by current player count. Player numbers are refreshed by server operators and our tracking checks."
      defaultSort="players"
      searchParams={sp}
      basePath="/servers/players"
      showSort={false}
    />
  );
}
