import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Most Played Hytale Servers",
  description:
    "The most active Hytale servers right now, ranked by live player count. See where players are gathering and join them in Orbis.",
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
      eyebrow="Busy right now"
      description="These are the most active worlds in the directory, ordered by current player count. Player numbers are refreshed by server operators and our tracking checks."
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
