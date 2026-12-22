import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Top Hytale Servers — Ranked by Player Votes",
  description:
    "Browse every Hytale server in the directory, ranked by real player votes. Filter by keyword, gamemode, country, version and status.",
};

export default async function ServersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  return (
    <ServerBrowseView
      tab="top"
      title="Top Hytale Servers"
      eyebrow="The full directory"
      description="Every published world in one place, ranked by player votes cast this month. Filter the list or switch how it is sorted to find your next community."
      defaultSort="votes"
      searchParams={sp}
      basePath="/servers"
      showSort
    />
  );
}
