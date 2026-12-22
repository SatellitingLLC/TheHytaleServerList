import { notFound } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { GAMEMODES } from "@/lib/constants";
import { pageHref, parseDirectoryParams, rawSearchParamsFrom } from "@/lib/search-params";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mode = GAMEMODES.find((item) => item.slug === slug);
  if (!mode) notFound();

  const query = parseDirectoryParams(rawSearchParamsFrom(request.nextUrl.searchParams));
  const tags = Array.from(new Set([mode.slug, ...query.tags]));
  const href = pageHref("/servers", { ...query, tags }, query.page);
  return NextResponse.redirect(new URL(href, request.nextUrl.origin), 308);
}
