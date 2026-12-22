import type { Metadata } from "next";
import type { ServerPublic } from "@/lib/types";
import { formatNumber, serverAddress, serverPath, serverVotePath } from "@/lib/utils";

export function buildServerMetadata(server: ServerPublic): Metadata {
  const title = `${server.name} — Hytale Server`;
  const ratingText =
    server.rating_count > 0
      ? `${Number(server.rating_average).toFixed(1)}/5 from ${formatNumber(server.rating_count)} reviews`
      : "no ratings yet";
  const description = `${server.tagline} Connect at ${serverAddress(server)}. ${formatNumber(server.monthly_votes)} votes this month, ${ratingText}.`;
  const canonical = serverPath(server);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: server.banner_url || server.icon_url || "/logo.png" }],
    },
  };
}

export function buildServerVoteMetadata(server: ServerPublic): Metadata {
  const title = `Vote for ${server.name}`;
  const description = `Support ${server.name} on The Hytale Server List. Vote once every 24 hours and help this Hytale community climb the monthly rankings.`;
  const canonical = serverVotePath(server);
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: server.banner_url || server.icon_url || "/logo.png" }],
    },
  };
}
