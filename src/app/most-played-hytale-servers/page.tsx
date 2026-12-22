import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Most Played Hytale Servers",
  description:
    "The Hytale servers with the most listed players, ordered by the latest admin-maintained player-count snapshots. See where players are gathering and join them in Orbis.",
  alternates: { canonical: "/servers/players" },
};

export default async function MostPlayedAliasPage({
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
      basePath="/most-played-hytale-servers"
      showSort={false}
      crumbs={[
        { label: "Home", href: "/" },
        { label: "Servers", href: "/servers" },
        { label: "Most Played" },
      ]}
    />
  );
}
