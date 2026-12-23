import type { Database } from "@/lib/database.types";

export type ServerRow = Database["public"]["Tables"]["servers"]["Row"];
export type ServerPublic = Omit<ServerRow, "api_key">;
export type ServerListResult = {
  servers: ServerPublic[];
  count: number;
  page: number;
  perPage: number;
  totalPages: number;
};
export type ServerVotifierConfigRow = Database["public"]["Tables"]["server_votifier_configs"]["Row"];
export type VotifierDeliveryRow = Database["public"]["Tables"]["votifier_deliveries"]["Row"];
export type ServerFaqRow = Database["public"]["Tables"]["server_faqs"]["Row"];
export type AdminServer = ServerRow & {
  api_key: string | null;
  votifier_config: ServerVotifierConfigRow | null;
  faqs: ServerFaqRow[];
};
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
export type PostRow = Database["public"]["Tables"]["posts"]["Row"];
export type MediaAssetRow = Database["public"]["Tables"]["media_assets"]["Row"];
export type VoteRow = Database["public"]["Tables"]["votes"]["Row"];
export type MediaType = Database["public"]["Enums"]["media_type"];
export type UserRole = Database["public"]["Enums"]["user_role"];

export type ServerLite = Pick<
  ServerRow,
  | "id"
  | "server_number"
  | "slug"
  | "name"
  | "tagline"
  | "banner_url"
  | "icon_url"
  | "status"
  | "players_online"
  | "max_players"
  | "monthly_votes"
  | "total_votes"
  | "rating_average"
  | "rating_count"
  | "tags"
  | "version"
  | "country_code"
  | "country_name"
  | "created_at"
  | "updated_at"
>;

export type SessionInfo = {
  user: {
    id: string;
    email?: string | null;
  };
  profile: ProfileRow | null;
  isAdmin: boolean;
};

export type ActionState = {
  ok?: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
};

export function stripServerSecret<T extends object>(server: T): Omit<T, "api_key"> {
  const copy = { ...server } as T & { api_key?: string };
  delete copy.api_key;
  return copy as Omit<T, "api_key">;
}
