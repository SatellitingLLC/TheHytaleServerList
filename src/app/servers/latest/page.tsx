import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Newest Hytale Servers",
  description:
    "Just launched or newly listed Hytale servers. Be an early adventurer in a fresh community and help shape its world from day one.",
};

export default async function NewestServersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  return (
    <ServerBrowseView
      tab="latest"
      title="Newest Hytale Servers"
      eyebrow="Fresh worlds"
      description="The newest additions to the directory, ordered by launch date. Early players get the best land, the closest communities and a real say in how a world grows."
      defaultSort="newest"
      searchParams={sp}
      basePath="/servers/latest"
      showSort={false}
    />
  );
}
