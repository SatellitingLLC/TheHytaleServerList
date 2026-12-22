import type { Metadata } from "next";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Recently Updated Hytale Servers",
  description:
    "Hytale servers that have recently updated their listing, version or features. Keep up with the communities shipping new content.",
};

export default async function RecentlyUpdatedPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  return (
    <ServerBrowseView
      tab="updated"
      title="Recently Updated Hytale Servers"
      eyebrow="Always evolving"
      description="Communities that have updated their listing most recently — new versions, fresh features and active staff. A good sign that a world is alive."
      defaultSort="updated"
      searchParams={sp}
      basePath="/servers/updated"
      showSort={false}
    />
  );
}
