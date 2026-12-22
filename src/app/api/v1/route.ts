import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, hasSecretKey } from "@/lib/supabase/admin";
import { serverAddress, serverPath } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const REPORTING_CACHE = "public, max-age=180";
const VOTES_SCAN_CAP = 1000;

function jsonResponse(data: unknown, status = 200, cache = "no-store") {
  return NextResponse.json(data, {
    status,
    headers: { ...CORS_HEADERS, "Cache-Control": cache },
  });
}

function textResponse(body: string, status = 200, cache = "no-store") {
  return new NextResponse(body, {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": cache },
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function htmlResponse(title: string, headers: string[], rows: string[][], cache = REPORTING_CACHE) {
  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>body{font-family:system-ui,sans-serif;background:#0c1428;color:#e6eefc;padding:24px}table{border-collapse:collapse;width:100%;max-width:860px}th,td{border:1px solid #2b3a5c;padding:8px 12px;text-align:left;font-size:14px}th{background:#15213f}h1{font-size:20px}</style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="${headers.length}">No results</td></tr>`}</tbody></table></body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { ...CORS_HEADERS, "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache },
  });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseLimit(params: URLSearchParams): { limit: number } | { error: string } {
  const raw = params.get("limit");
  if (raw === null) return { limit: 100 };
  if (!/^[0-9]+$/.test(raw) || /^0+$/.test(raw)) return { error: "Invalid limit parameter" };
  const value = Number(raw);
  if (!Number.isFinite(value)) return { limit: 1000 };
  return { limit: Math.min(1000, Math.floor(value)) };
}

async function mergePostBody(request: NextRequest, params: URLSearchParams): Promise<NextResponse | null> {
  if (request.method !== "POST") return null;
  const contentType = (request.headers.get("content-type") ?? "").trim().toLowerCase();
  if (!contentType) return null;

  if (contentType.includes("application/json")) {
    let raw: string;
    try {
      raw = await request.text();
    } catch {
      return jsonResponse({ error: "Malformed JSON body" }, 400);
    }
    if (!raw.trim()) return null;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return jsonResponse({ error: "Malformed JSON body" }, 400);
    }
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return jsonResponse({ error: "JSON body must be an object" }, 400);
    }
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (value === undefined || value === null) continue;
      if (typeof value !== "string" && typeof value !== "number" && typeof value !== "boolean") {
        return jsonResponse({ error: "JSON body values must be scalars" }, 400);
      }
      params.set(key, String(value));
    }
    return null;
  }

  if (contentType.includes("form")) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return jsonResponse({ error: "Malformed form body" }, 400);
    }
    for (const [key, value] of form.entries()) {
      if (typeof value !== "string") {
        return jsonResponse({ error: "Form body values must be strings" }, 400);
      }
      params.set(key, value);
    }
    return null;
  }

  return jsonResponse({ error: "Unsupported Content-Type" }, 415);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: NextRequest) {
  return handleRequest(request);
}

export async function POST(request: NextRequest) {
  return handleRequest(request);
}

async function handleRequest(request: NextRequest) {
  try {
    const params = new URLSearchParams(request.nextUrl.searchParams);

    const bodyError = await mergePostBody(request, params);
    if (bodyError) return bodyError;

    if (!hasSecretKey()) {
      console.error("Public API unavailable: SUPABASE_SECRET_KEY is not configured.");
      return jsonResponse({ error: "The public API is temporarily unavailable." }, 503);
    }

    const key = (params.get("key") ?? "").trim();
    if (!key || !UUID_RE.test(key)) {
      return jsonResponse({ error: "Invalid server API key" }, 401);
    }

    const supabase = createAdminClient();
    const { data: keyRow, error: keyError } = await supabase
      .from("server_api_keys")
      .select("server_id")
      .eq("api_key", key)
      .maybeSingle();

    if (keyError) return jsonResponse({ error: "Could not verify the server key." }, 500);
    if (!keyRow) return jsonResponse({ error: "Invalid server API key" }, 401);

    const { data: server, error: serverError } = await supabase
      .from("servers")
      .select("*")
      .eq("id", keyRow.server_id)
      .maybeSingle();

    if (serverError) return jsonResponse({ error: "Could not verify the server key." }, 500);
    if (!server) return jsonResponse({ error: "Invalid server API key" }, 401);

    const object = (params.get("object") ?? "").toLowerCase();
    const element = (params.get("element") ?? "").toLowerCase();
    const format = (params.get("format") ?? "").trim().toLowerCase();
    const identifier = params.get("identifier");

    if (identifier !== null && identifier.length > 200) {
      return jsonResponse({ error: "identifier must be at most 200 characters" }, 400);
    }
    if (params.has("rank") && params.get("rank") !== "nickname") {
      return jsonResponse({ error: "Invalid rank parameter" }, 400);
    }

    /* ------------------------------------------------------------------ */
    /* Votes: check / claim                                                 */
    /* ------------------------------------------------------------------ */
    if (object === "votes" && element === "claim") {
      if (format !== "" && format !== "json") {
        return jsonResponse({ error: "Invalid format parameter" }, 400);
      }

      const rawUsername = params.get("username");
      const username = (rawUsername ?? "").trim();
      if (!username) return jsonResponse({ error: "Missing required parameter: username" }, 400);
      if (username.length < 2 || username.length > 32) {
        return jsonResponse({ error: "Username must be 2-32 characters" }, 400);
      }

      const wantsJson = format === "json" || identifier !== null;
      const output = (status: number) =>
        wantsJson ? jsonResponse({ status, identifier: identifier ?? null }) : textResponse(String(status));

      const isClaimAction = request.method === "POST" || params.get("action") === "post";

      if (!isClaimAction) {
        const { data, error } = await supabase.rpc("get_vote_status", {
          p_server_id: server.id,
          p_username: username,
        });
        if (error) {
          console.error("get_vote_status RPC failed:", error);
          return jsonResponse({ error: "Could not look up votes." }, 500);
        }
        const status = Number(data) === 1 ? 1 : Number(data) === 2 ? 2 : 0;
        return output(status);
      }

      const { data, error } = await supabase.rpc("claim_vote", {
        p_server_id: server.id,
        p_username: username,
      });
      if (error) {
        console.error("claim_vote RPC failed:", error);
        return jsonResponse({ error: "Could not claim vote." }, 500);
      }
      return output(Number(data) === 1 ? 1 : 0);
    }

    /* ------------------------------------------------------------------ */
    /* Server detail                                                        */
    /* ------------------------------------------------------------------ */
    if (object === "servers" && element === "detail") {
      if (format !== "" && format !== "json" && format !== "html") {
        return jsonResponse({ error: "Invalid format parameter" }, 400);
      }
      return jsonResponse(
        {
          id: server.id,
          server_number: server.server_number,
          slug: server.slug,
          name: server.name,
          address: serverAddress(server),
          ip: server.ip,
          port: server.port,
          country: server.country_name,
          country_code: server.country_code,
          version: server.version,
          tags: server.tags,
          status: server.status,
          players: server.players_online,
          max_players: server.max_players,
          uptime: Number(server.uptime),
          votes: { month: server.monthly_votes, total: server.total_votes },
          rating: { average: Number(server.rating_average), count: server.rating_count },
          featured: server.featured,
          sponsored: server.sponsored,
          created_at: server.created_at,
          updated_at: server.updated_at,
          url: `${request.nextUrl.origin}${serverPath(server)}`,
        },
        200,
        REPORTING_CACHE,
      );
    }

    /* ------------------------------------------------------------------ */
    /* Voters list                                                          */
    /* ------------------------------------------------------------------ */
    if (object === "servers" && element === "voters") {
      if (format !== "" && format !== "json" && format !== "html") {
        return jsonResponse({ error: "Invalid format parameter" }, 400);
      }

      const monthRaw = params.get("month");
      let month: "current" | "previous" = "current";
      if (monthRaw !== null) {
        if (monthRaw !== "current" && monthRaw !== "previous") {
          return jsonResponse({ error: "Invalid month parameter" }, 400);
        }
        month = monthRaw;
      }

      const parsedLimit = parseLimit(params);
      if ("error" in parsedLimit) return jsonResponse({ error: parsedLimit.error }, 400);
      const limit = parsedLimit.limit;

      const now = new Date();
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (month === "previous" ? 1 : 0), 1));
      const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));

      const { data: votes, error } = await supabase
        .from("votes")
        .select("voter_name")
        .eq("server_id", server.id)
        .gte("created_at", start.toISOString())
        .lt("created_at", end.toISOString())
        .limit(10000);
      if (error) return jsonResponse({ error: "Could not load voters." }, 500);

      const counts = new Map<string, { nickname: string; votes: number }>();
      for (const row of (votes ?? []) as { voter_name: string }[]) {
        const keyLower = row.voter_name.toLowerCase();
        const existing = counts.get(keyLower);
        if (existing) existing.votes += 1;
        else counts.set(keyLower, { nickname: row.voter_name, votes: 1 });
      }
      const allVoters = [...counts.values()].sort((a, b) => b.votes - a.votes || a.nickname.localeCompare(b.nickname));
      const voters = allVoters.slice(0, limit);

      if (format === "html") {
        return htmlResponse(
          `${server.name} — top voters (${month} month)`,
          ["#", "Nickname", "Votes"],
          voters.map((voter, index) => [String(index + 1), voter.nickname, String(voter.votes)]),
        );
      }
      return jsonResponse(
        { month, server: server.name, total_voters: allVoters.length, voters },
        200,
        REPORTING_CACHE,
      );
    }

    /* ------------------------------------------------------------------ */
    /* Votes list                                                           */
    /* ------------------------------------------------------------------ */
    if (object === "servers" && element === "votes") {
      if (format !== "" && format !== "json" && format !== "html") {
        return jsonResponse({ error: "Invalid format parameter" }, 400);
      }

      const parsedLimit = parseLimit(params);
      if ("error" in parsedLimit) return jsonResponse({ error: parsedLimit.error }, 400);
      const limit = parsedLimit.limit;

      let nickname: string | null = null;
      if (params.has("nickname")) {
        const trimmed = (params.get("nickname") ?? "").trim();
        if (trimmed.length < 2 || trimmed.length > 32) {
          return jsonResponse({ error: "Nickname must be 2-32 characters" }, 400);
        }
        nickname = trimmed;
      }

      const { data, error } = await supabase
        .from("votes")
        .select("voter_name, claimed, created_at")
        .eq("server_id", server.id)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(nickname ? VOTES_SCAN_CAP : limit);

      if (error) {
        console.error("Votes reporting query failed:", error);
        return jsonResponse({ error: "Could not load votes." }, 500);
      }

      let votes = (data ?? []) as { voter_name: string; claimed: boolean; created_at: string }[];
      if (nickname) {
        const wanted = nickname.toLowerCase();
        votes = votes.filter((vote) => vote.voter_name.toLowerCase() === wanted).slice(0, limit);
      }

      const rows = votes.map((vote) => ({
        nickname: vote.voter_name,
        claimed: vote.claimed,
        date: vote.created_at,
      }));

      if (format === "html") {
        return htmlResponse(
          `${server.name} — recent votes`,
          ["Nickname", "Claimed", "Date (UTC)"],
          rows.map((vote) => [vote.nickname, vote.claimed ? "Yes" : "No", vote.date]),
        );
      }
      return jsonResponse({ server: server.name, votes: rows }, 200, REPORTING_CACHE);
    }

    return jsonResponse(
      { error: "Unsupported object/element combination. See /help/api for available endpoints." },
      400,
    );
  } catch (error) {
    console.error("Public API error:", error);
    return jsonResponse({ error: "Unexpected server error." }, 500);
  }
}
