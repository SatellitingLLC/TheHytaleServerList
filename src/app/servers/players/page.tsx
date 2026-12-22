import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Most Played Hytale Servers",
  description:
    "The Hytale servers with the most listed players, ordered by the latest admin-maintained player-count snapshots. See where players are gathering and join them in Orbis.",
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
      eyebrow="Most listed players"
      description="These worlds have the highest listed player counts in the directory, ordered by the latest admin-maintained snapshots. Player numbers are updated by the admin team and are not live tracking."
      defaultSort="players"
      searchParams={sp}
      basePath="/servers/players"
      showSort={false}
    />
  );
}
