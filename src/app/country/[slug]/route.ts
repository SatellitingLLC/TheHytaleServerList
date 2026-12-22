import { notFound } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { COUNTRIES, COUNTRY_BY_CODE, COUNTRY_ROUTE_ALIASES } from "@/lib/constants";
import { getDirectoryStats } from "@/lib/data";
import { pageHref, parseDirectoryParams, rawSearchParamsFrom } from "@/lib/search-params";
import { countryToSlug } from "@/lib/utils";

async function resolveCountryName(slug: string) {
  const normalized = slug.toLowerCase();
  const alias = COUNTRY_ROUTE_ALIASES[normalized];
  const stats = await getDirectoryStats();
  const found =
    stats.countries.find((country) => countryToSlug(country.name) === normalized) ??
    stats.countries.find((country) => country.code.toLowerCase() === normalized) ??
    (alias ? stats.countries.find((country) => country.code === alias) : undefined);
  if (found) return found.name;

  const known = COUNTRIES.find(
    (country) => countryToSlug(country.name) === normalized || country.code.toLowerCase() === normalized,
  );
  if (known) return known.name;
  return alias ? COUNTRY_BY_CODE.get(alias)?.name : undefined;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const countryName = await resolveCountryName(slug);
  if (!countryName) notFound();

  const query = parseDirectoryParams(rawSearchParamsFrom(request.nextUrl.searchParams));
  const href = pageHref("/servers", { ...query, country: countryName }, query.page);
  return NextResponse.redirect(new URL(href, request.nextUrl.origin), 308);
}
