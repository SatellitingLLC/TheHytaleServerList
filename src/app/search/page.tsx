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
  const q = firstParam(sp.q) || firstParam(sp.query);
  const tag = firstParam(sp.tag);
  redirect(`/find${buildQuery({ q: q || undefined, tags: tag || undefined })}`);
}
