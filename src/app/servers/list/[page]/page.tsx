import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ServerBrowseView } from "@/components/server-browse";
import type { RawSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Hytale Server List",
  description: "Page through the complete Hytale server directory ranked by player votes.",
  robots: { index: false, follow: true },
};

export default async function ServerListPage({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<RawSearchParams>;
}) {
  const { page: pageParam } = await params;
  const pageNumber = Number.parseInt(pageParam, 10);
  if (!Number.isFinite(pageNumber) || pageNumber < 1) notFound();
  if (pageNumber === 1) redirect("/servers");

  const sp = await searchParams;
  return (
    <ServerBrowseView
      tab="top"
      title={`Hytale Server List — Page ${pageNumber}`}
      eyebrow="The full directory"
      description="Every published world in one place, ranked by player votes cast this month. Keep browsing to discover your next community."
      defaultSort="votes"
      searchParams={sp}
      basePath="/servers"
      showSort
      pageOverride={pageNumber}
    />
  );
}
