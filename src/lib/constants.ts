import type { MediaType } from "@/lib/types";

export const SITE_NAME = "The Hytale Server List";
export const SITE_SHORT_NAME = "Hytale Server List";
export const SITE_TAGLINE = "Browse, compare and vote for Hytale servers";
export const SITE_DESCRIPTION =
  "Browse Hytale servers by gamemode, version and country. Compare votes, reviews and listing details, copy a server address and vote once every 24 hours.";
export const SITE_EMAIL = "admin@hytaleserverlist.gg";
export const SUBMISSIONS_EMAIL = "submissions@hytaleserverlist.gg";

export type GamemodeInfo = {
  slug: string;
  name: string;
  plural: string;
  icon: string;
  description: string;
  hero: string;
  gradient: string;
};

export const GAMEMODES: GamemodeInfo[] = [
  {
    slug: "survival",
    name: "Survival",
    plural: "Survival Servers",
    icon: "Trees",
    description:
      "Gather resources, build bases, explore dungeons and survive in persistent multiplayer worlds.",
    hero: "Classic Hytale survival with a community twist.",
    gradient: "from-emerald-500/25 via-teal-500/10 to-transparent",
  },
  {
    slug: "mmorpg",
    name: "MMORPG",
    plural: "MMORPG Servers",
    icon: "Crown",
    description:
      "Level up, master classes, clear dungeons and chase loot in immersive persistent RPG worlds.",
    hero: "Deep progression, quests, classes and group bosses.",
    gradient: "from-violet-500/25 via-fuchsia-500/10 to-transparent",
  },
  {
    slug: "pvp",
    name: "PvP",
    plural: "PvP Servers",
    icon: "Swords",
    description:
      "Arenas, kits, duels, faction wars and leaderboards for players who love competition.",
    hero: "Test your skill against other players.",
    gradient: "from-rose-500/25 via-red-500/10 to-transparent",
  },
  {
    slug: "pve",
    name: "PvE",
    plural: "PvE Servers",
    icon: "Shield",
    description:
      "Cooperative worlds focused on events, bosses, quests and friendly progression.",
    hero: "Team up against the world, not each other.",
    gradient: "from-sky-500/25 via-blue-500/10 to-transparent",
  },
  {
    slug: "modded",
    name: "Modded",
    plural: "Modded Servers",
    icon: "Wrench",
    description:
      "Custom mods, tech, magic, new mobs, biomes, items and entirely new mechanics.",
    hero: "Whole new systems built on top of Hytale.",
    gradient: "from-amber-500/25 via-orange-500/10 to-transparent",
  },
  {
    slug: "skyblock",
    name: "Skyblock",
    plural: "Skyblock Servers",
    icon: "Cloud",
    description:
      "Start on a floating island, grind resources, expand farms and build a sky empire.",
    hero: "From one block to an empire in the clouds.",
    gradient: "from-cyan-500/25 via-sky-500/10 to-transparent",
  },
  {
    slug: "smp",
    name: "SMP",
    plural: "SMP Servers",
    icon: "Users",
    description:
      "Classic multiplayer survival with friends — build, trade, explore and craft together.",
    hero: "Community-first survival multiplayer.",
    gradient: "from-lime-500/25 via-emerald-500/10 to-transparent",
  },
  {
    slug: "minigames",
    name: "MiniGames",
    plural: "MiniGames Servers",
    icon: "Gamepad2",
    description:
      "Fast arenas, parkour, races, skywars, spleef and party games with quick queues.",
    hero: "Jump in, play a round, come back for more.",
    gradient: "from-pink-500/25 via-rose-500/10 to-transparent",
  },
  {
    slug: "adventure",
    name: "Adventure",
    plural: "Adventure Servers",
    icon: "Compass",
    description:
      "Quests, custom worlds, dungeons, bosses and story-driven gameplay for explorers.",
    hero: "Story-rich worlds built for discovery.",
    gradient: "from-indigo-500/25 via-violet-500/10 to-transparent",
  },
  {
    slug: "roleplay",
    name: "Roleplay",
    plural: "Roleplay Servers",
    icon: "Drama",
    description:
      "Become a character in custom-lore worlds with towns, factions, quests and player stories.",
    hero: "Live another life in Orbis.",
    gradient: "from-purple-500/25 via-pink-500/10 to-transparent",
  },
  {
    slug: "factions",
    name: "Factions",
    plural: "Factions Servers",
    icon: "Flag",
    description:
      "Claim land, build alliances, raid rivals and dominate the map with your faction.",
    hero: "Empire building with real risk and reward.",
    gradient: "from-red-500/25 via-orange-500/10 to-transparent",
  },
  {
    slug: "towny",
    name: "Towny",
    plural: "Towny Servers",
    icon: "Castle",
    description:
      "Found towns and nations, protect claims, trade and play politics with allies.",
    hero: "Build a town, govern a nation.",
    gradient: "from-yellow-500/25 via-amber-500/10 to-transparent",
  },
  {
    slug: "anarchy",
    name: "Anarchy",
    plural: "Anarchy Servers",
    icon: "Flame",
    description:
      "No rules, no resets, total freedom. Raid, grief and survive in lawless worlds.",
    hero: "No rules. Everything is allowed.",
    gradient: "from-zinc-500/25 via-red-500/10 to-transparent",
  },
  {
    slug: "hardcore",
    name: "Hardcore",
    plural: "Hardcore Servers",
    icon: "Skull",
    description:
      "Harsher survival, limited lives, tougher mobs and brutal challenges for veterans.",
    hero: "High stakes. No second chances.",
    gradient: "from-stone-500/25 via-rose-500/10 to-transparent",
  },
  {
    slug: "creative",
    name: "Creative",
    plural: "Creative Servers",
    icon: "Hammer",
    description:
      "Unlimited resources, build plots, WorldEdit tools and space to realise big ideas.",
    hero: "Build without limits.",
    gradient: "from-teal-500/25 via-cyan-500/10 to-transparent",
  },
  {
    slug: "vanilla",
    name: "Vanilla",
    plural: "Vanilla Servers",
    icon: "Leaf",
    description:
      "Pure Hytale survival with minimal changes — the classic experience, online with friends.",
    hero: "Unmodified Hytale, shared with others.",
    gradient: "from-green-500/25 via-lime-500/10 to-transparent",
  },
];

export const EXTRA_TAGS: Omit<GamemodeInfo, "gradient">[] = [
  {
    slug: "economy",
    name: "Economy",
    plural: "Economy Servers",
    icon: "Coins",
    description: "Player-driven markets, shops, auctions and trading at the heart of the server.",
    hero: "Trade, profit and build an empire.",
  },
  {
    slug: "chill",
    name: "Chill",
    plural: "Chill Servers",
    icon: "Coffee",
    description: "Relaxed, low-pressure communities that welcome new and casual players.",
    hero: "No pressure. Just good company.",
  },
  {
    slug: "co-op",
    name: "Co-op",
    plural: "Co-op Servers",
    icon: "HeartHandshake",
    description: "Team up with friends or make new ones through shared progression and parties.",
    hero: "Better together.",
  },
  {
    slug: "quests",
    name: "Quests",
    plural: "Quest Servers",
    icon: "ScrollText",
    description: "Hand-crafted questlines, stories and objectives that guide your adventure.",
    hero: "Every great journey starts with a quest.",
  },
  {
    slug: "raids",
    name: "Raids",
    plural: "Raid Servers",
    icon: "Zap",
    description: "Coordinated group encounters, multi-phase bosses and rewarding endgame content.",
    hero: "Assemble your party.",
  },
  {
    slug: "sandbox",
    name: "Sandbox",
    plural: "Sandbox Servers",
    icon: "Boxes",
    description: "Open-ended worlds where players shape the rules, economy and story.",
    hero: "Your world, your rules.",
  },
];

export const ALL_TAGS = [...GAMEMODES, ...EXTRA_TAGS];

export function getTagInfo(slug: string) {
  return ALL_TAGS.find((tag) => tag.slug === slug);
}

export function tagLabel(slug: string) {
  const info = getTagInfo(slug);
  if (info) return info.name;
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const VERSIONS = ["0.8.3", "0.8.2", "0.8.1", "0.8.0", "0.7.7", "0.7.4", "0.7.0", "0.5.7"];

export type ServerSort =
  | "votes"
  | "total_votes"
  | "rating"
  | "players"
  | "newest"
  | "updated"
  | "name";

export const SORT_OPTIONS: { value: ServerSort; label: string }[] = [
  { value: "votes", label: "Most votes this month" },
  { value: "rating", label: "Highest rated" },
  { value: "players", label: "Most players online" },
  { value: "total_votes", label: "Most votes all-time" },
  { value: "newest", label: "Newest servers" },
  { value: "updated", label: "Recently updated" },
  { value: "name", label: "Name (A–Z)" },
];

export const COUNTRIES: { code: string; name: string }[] = [
  { code: "US", name: "United States" },
  { code: "GB", name: "United Kingdom" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
  { code: "ES", name: "Spain" },
  { code: "IT", name: "Italy" },
  { code: "PT", name: "Portugal" },
  { code: "NL", name: "Netherlands" },
  { code: "BE", name: "Belgium" },
  { code: "AT", name: "Austria" },
  { code: "CH", name: "Switzerland" },
  { code: "IE", name: "Ireland" },
  { code: "PL", name: "Poland" },
  { code: "CZ", name: "Czechia" },
  { code: "SK", name: "Slovakia" },
  { code: "HU", name: "Hungary" },
  { code: "RO", name: "Romania" },
  { code: "BG", name: "Bulgaria" },
  { code: "SE", name: "Sweden" },
  { code: "NO", name: "Norway" },
  { code: "FI", name: "Finland" },
  { code: "DK", name: "Denmark" },
  { code: "LT", name: "Lithuania" },
  { code: "LV", name: "Latvia" },
  { code: "EE", name: "Estonia" },
  { code: "SI", name: "Slovenia" },
  { code: "HR", name: "Croatia" },
  { code: "RS", name: "Serbia" },
  { code: "GR", name: "Greece" },
  { code: "UA", name: "Ukraine" },
  { code: "RU", name: "Russia" },
  { code: "TR", name: "Turkey" },
  { code: "CA", name: "Canada" },
  { code: "MX", name: "Mexico" },
  { code: "BR", name: "Brazil" },
  { code: "AR", name: "Argentina" },
  { code: "CL", name: "Chile" },
  { code: "AU", name: "Australia" },
  { code: "NZ", name: "New Zealand" },
  { code: "JP", name: "Japan" },
  { code: "KR", name: "South Korea" },
  { code: "CN", name: "China" },
  { code: "IN", name: "India" },
  { code: "SG", name: "Singapore" },
  { code: "ZA", name: "South Africa" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "IL", name: "Israel" },
];

export const COUNTRY_BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

export const COUNTRY_ROUTE_ALIASES: Record<string, string> = {
  "united-states-of-america": "US",
  usa: "US",
  "united-states": "US",
  uk: "GB",
  "great-britain": "GB",
  "united-kingdom": "GB",
  holland: "NL",
  "the-netherlands": "NL",
  czech: "CZ",
  "czech-republic": "CZ",
  korea: "KR",
  "south-korea": "KR",
  uae: "AE",
};

export const BLOG_CATEGORIES = ["News", "Patch Notes", "Guides", "Community", "Editorial"];

export const MEDIA_TYPES: { value: MediaType; label: string; singular: string; description: string }[] = [
  { value: "banner", label: "Banners", singular: "Banner", description: "Wide headers for Discord, forums and partner pages." },
  { value: "icon", label: "Icons", singular: "Icon", description: "Square marks for avatars, badges and server listings." },
  { value: "wallpaper", label: "Wallpapers", singular: "Wallpaper", description: "Desktop and mobile backgrounds for your setup." },
  { value: "promo", label: "Promo Cards", singular: "Promo", description: "Social share cards sized for Open Graph and X." },
];

export const SERVER_PAGE_SIZE = 15;

export const SERVER_DESCRIPTION_MAX_WORDS = 5000;
export const SERVER_FAQ_ANSWER_MAX_CHARS = 500;
export const SERVER_FAQ_MAX_ITEMS = 20;

export const SERVER_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const SERVER_IMAGE_MAX_SIDE = 8000;

export type ServerImageKind = "banner" | "icon";

export type FaqBankItem = {
  id: string;
  question: string;
};

/** Curated questions server owners can attach answers to (stored as plain text). */
export const FAQ_BANK: FaqBankItem[] = [
  { id: "join", question: "How do I join the server?" },
  { id: "game-modes", question: "What game modes are available?" },
  { id: "free-to-play", question: "Is the server free to play?" },
  { id: "mods-plugins", question: "Does the server have mods or plugins?" },
  { id: "rules", question: "Are there server rules?" },
  { id: "support", question: "How do I get support?" },
  { id: "discord", question: "Does the server have a Discord?" },
  { id: "vote-rewards", question: "Are there vote rewards?" },
  { id: "whitelist", question: "Can I apply for a whitelist?" },
  { id: "pvp", question: "Is PvP enabled?" },
  { id: "updates", question: "How often is the server updated?" },
  { id: "owner", question: "Who runs the server?" },
  { id: "wipes", question: "How often does the server wipe?" },
  { id: "friends", question: "Can I play with friends?" },
  { id: "age", question: "Is there an age requirement?" },
  { id: "region", question: "Where is the server hosted?" },
  { id: "ranks", question: "Can I buy ranks or perks?" },
  { id: "events", question: "Does the server run scheduled events?" },
  { id: "reporting", question: "How do I report a player?" },
  { id: "client-requirements", question: "Do I need a specific client to play?" },
];

/** Every built-in DaisyUI theme (alphabetical order). */
export const DAISY_THEMES = [
  "light",
  "dark",
  "cupcake",
  "bumblebee",
  "emerald",
  "corporate",
  "synthwave",
  "retro",
  "cyberpunk",
  "valentine",
  "halloween",
  "garden",
  "forest",
  "aqua",
  "lofi",
  "pastel",
  "fantasy",
  "wireframe",
  "black",
  "luxury",
  "dracula",
  "cmyk",
  "autumn",
  "business",
  "acid",
  "lemonade",
  "night",
  "coffee",
  "winter",
  "dim",
  "nord",
  "sunset",
  "caramellatte",
  "abyss",
  "silk",
] as const;

export type DaisyTheme = (typeof DAISY_THEMES)[number];

export const SYSTEM_THEME_MAP = { dark: "night", light: "cmyk" } as const;

/** localStorage key shared by the theme picker and the inline bootstrap script. */
export const THEME_STORAGE_KEY = "hytale-theme";
