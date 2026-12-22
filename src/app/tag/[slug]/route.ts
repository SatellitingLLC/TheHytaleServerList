import { notFound } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { pageHref, parseDirectoryParams, rawSearchParamsFrom } from "@/lib/search-params";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const normalized = slug.toLowerCase();
  if (!/^[a-z0-9-]+$/.test(normalized)) notFound();

  const query = parseDirectoryParams(rawSearchParamsFrom(request.nextUrl.searchParams));
  const tags = Array.from(new Set([normalized, ...query.tags]));
  const href = pageHref("/servers", { ...query, tags }, query.page);
  return NextResponse.redirect(new URL(href, request.nextUrl.origin), 308);
}
