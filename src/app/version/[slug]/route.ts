import { notFound } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { pageHref, parseDirectoryParams, rawSearchParamsFrom } from "@/lib/search-params";
import { versionFromSlug } from "@/lib/utils";

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const version = versionFromSlug(slug);
  if (!/^\d+\.\d+\.\d+$/.test(version)) notFound();

  const query = parseDirectoryParams(rawSearchParamsFrom(request.nextUrl.searchParams));
  const href = pageHref("/servers", { ...query, version }, query.page);
  return NextResponse.redirect(new URL(href, request.nextUrl.origin), 308);
}
