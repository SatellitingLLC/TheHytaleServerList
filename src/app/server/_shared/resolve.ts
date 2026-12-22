import { notFound, permanentRedirect } from "next/navigation";
import { getServerByNumber, getServerBySlug } from "@/lib/data";
import type { ServerPublic } from "@/lib/types";
import { isServerNumberSegment, serverPath, serverVotePath } from "@/lib/utils";

function parseServerNumber(raw: string) {
  return isServerNumberSegment(raw) ? Number.parseInt(raw, 10) : null;
}

/** Data-only lookup for generateMetadata (never redirects). */
export async function getServerForMetadata(rawNumber: string): Promise<ServerPublic | null> {
  const serverNumber = parseServerNumber(rawNumber);
  if (serverNumber !== null) return getServerByNumber(serverNumber);
  return getServerBySlug(rawNumber);
}

/**
 * Resolves the canonical server detail page for /server/[number] and
 * /server/[number]/[slug]. Missing or wrong slugs (and legacy /server/[slug]
 * URLs) permanently redirect (308) to /server/<number>/<slug>.
 */
export async function resolveServerDetail(rawNumber: string, rawSlug?: string): Promise<ServerPublic> {
  const serverNumber = parseServerNumber(rawNumber);
  if (serverNumber !== null) {
    const server = await getServerByNumber(serverNumber);
    if (!server) notFound();
    if (rawSlug !== server.slug) permanentRedirect(serverPath(server));
    return server;
  }

  // Legacy /server/<slug> URL.
  const server = await getServerBySlug(rawNumber);
  if (!server) notFound();
  permanentRedirect(serverPath(server));
}

/**
 * Resolves the canonical vote page for /server/[number]/vote and
 * /server/[number]/[slug]/vote. Bare numeric URLs, wrong slugs and legacy
 * /server/<slug>/vote URLs permanently redirect (308) to the canonical vote URL.
 */
export async function resolveServerVote(rawNumber: string, rawSlug?: string): Promise<ServerPublic> {
  const serverNumber = parseServerNumber(rawNumber);
  if (serverNumber !== null) {
    const server = await getServerByNumber(serverNumber);
    if (!server) notFound();
    if (rawSlug !== server.slug) permanentRedirect(serverVotePath(server));
    return server;
  }

  // Legacy /server/<slug>/vote URL.
  const server = await getServerBySlug(rawNumber);
  if (!server) notFound();
  permanentRedirect(serverVotePath(server));
}
