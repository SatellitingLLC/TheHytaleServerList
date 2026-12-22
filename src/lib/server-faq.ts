import { tagLabel } from "@/lib/constants";
import { formatNumber, serverAddress } from "@/lib/utils";

export type ServerFaq = { q: string; a: string };

type ServerFaqSource = {
  name: string;
  ip: string;
  port?: number | null;
  status: string;
  players_online: number;
  max_players: number;
  version: string;
  tags: string[];
};

/** Builds the generated FAQ entries shown on a server detail page and in FAQPage JSON-LD. */
export function buildServerFaqs(server: ServerFaqSource): ServerFaq[] {
  const address = serverAddress(server);
  const tags = server.tags.map((tag) => tagLabel(tag)).filter(Boolean);

  return [
    {
      q: `What is the server IP for ${server.name}?`,
      a: `The server address for ${server.name} is ${address}. Copy it from this page and paste it into Hytale's Add Server dialog. The server is currently ${server.status} with ${formatNumber(server.players_online)} of ${formatNumber(server.max_players)} slots filled.`,
    },
    {
      q: `How do I play on ${server.name}?`,
      a: `Open Hytale, go to the Servers tab, click Add Server and enter "${server.name}" as the name and "${address}" as the address. Save the entry, select ${server.name} and press Join. Make sure your game client is on version ${server.version}.`,
    },
    {
      q: `Which Hytale version does ${server.name} support?`,
      a: `${server.name} is listed for Hytale ${server.version}. If you cannot connect, check that your client is on the same version. You can filter other worlds by version in the server directory.`,
    },
    {
      q: `Which gamemodes and features does ${server.name} offer?`,
      a: tags.length > 0
        ? `${server.name} is tagged with ${tags.join(", ")}. Read the description above for a full overview of its worlds, progression and community.`
        : `${server.name} has not listed specific gamemodes yet. Read the description above or check the server's website for a full overview of its worlds, progression and community.`,
    },
    {
      q: `Is ${server.name} free to play on?`,
      a: `Yes — joining ${server.name} is free; you only need to own Hytale. If the server offers optional perks, they are not required to play.`,
    },
    {
      q: `How do I vote for ${server.name}?`,
      a: `Visit the vote page for ${server.name}, enter your Hytale username and submit. You can vote once every 24 hours. Votes help the server climb the monthly rankings and may unlock in-game rewards.`,
    },
  ];
}
