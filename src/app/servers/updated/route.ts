import { NextResponse, type NextRequest } from "next/server";
import { pageHref, parseDirectoryParams, rawSearchParamsFrom } from "@/lib/search-params";

export function GET(request: NextRequest) {
  const params = parseDirectoryParams(rawSearchParamsFrom(request.nextUrl.searchParams));
  const href = pageHref("/servers", { ...params, sort: "updated" }, params.page);
  return NextResponse.redirect(new URL(href, request.nextUrl.origin), 308);
}
