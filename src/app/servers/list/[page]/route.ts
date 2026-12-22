import { notFound } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { pageHref, parseDirectoryParams, rawSearchParamsFrom } from "@/lib/search-params";

export async function GET(request: NextRequest, { params }: { params: Promise<{ page: string }> }) {
  const { page: pageParam } = await params;
  if (!/^\d+$/.test(pageParam)) notFound();
  const pageNumber = Number.parseInt(pageParam, 10);
  if (pageNumber < 1) notFound();

  const query = parseDirectoryParams(rawSearchParamsFrom(request.nextUrl.searchParams));
  const href = pageHref("/servers", query, pageNumber);
  return NextResponse.redirect(new URL(href, request.nextUrl.origin), 308);
}
