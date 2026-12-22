import { redirect } from "next/navigation";
import { buildQuery, firstParam, type RawSearchParams } from "@/lib/search-params";

export const metadata = {
  title: "Search Hytale Servers",
};

export default async function SearchAliasPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const sp = await searchParams;
  const next: RawSearchParams = { ...sp };
  const q = firstParam(sp.q) || firstParam(sp.query);
  const tags = sp.tags ?? sp.tag;

  delete next.query;
  delete next.tag;
  if (q) next.q = q;
  else delete next.q;
  if (tags) next.tags = tags;
  else delete next.tags;

  redirect(`/servers${buildQuery(next)}`);
}
