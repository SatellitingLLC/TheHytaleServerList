import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, hasServiceRoleKey } from "@/lib/supabase/admin";
import { serverAddress } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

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

function htmlResponse(title: string, headers: string[], rows: string[][], cache = "public, max-age=180") {
  const head = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const body = rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>body{font-family:system-ui,sans-serif;background:#0c1428;color:#e6eefc;padding:24px}table{border-collapse:collapse;width:100%;max-width:860px}th,td{border:1px solid #2b3a5c;padding:8px 12px;text-align:left;font-size:14px}th{background:#15213f}h1{font-size:20px}</style></head><body><h1>${escapeHtml(title)}</h1><table><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="${headers.length}">No results</td></tr>`}</tbody></table></body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: { ...CORS_HEADERS, "Content-Type": "text/html; charset=utf-8", "Cache-Control": cache },
  });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

    // Merge POST body parameters (JSON or form-encoded) into the query params.
    if (request.method === "POST") {
      const contentType = request.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        try {
          const body = (await request.json()) as Record<string, unknown>;
          for (const [key, value] of Object.entries(body)) {
            if (value !== undefined && value !== null) params.set(key, String(value));
          }
        } catch {
          // Empty or malformed JSON body — query params still apply.
        }
      } else if (contentType.includes("form")) {
        try {
          const form = await request.formData();
          for (const [key, value] of form.entries()) {
            if (typeof value === "string") params.set(key, value);
          }
        } catch {
          // Ignore malformed bodies.
        }
      }
    }

    if (!hasServiceRoleKey()) {
      return jsonResponse(
        { error: "The public API is not configured on this deployment (SUPABASE_SERVICE_ROLE_KEY is missing)." },
        503,
      );
    }

    const key = (params.get("key") ?? "").trim();
    if (!key || !UUID_RE.test(key)) {
      return jsonResponse({ error: "Invalid server API key" }, 401);
    }

    const supabase = createAdminClient();
    const { data: server, error: serverError } = await supabase
      .from("servers")
      .select("*")
      .eq("api_key", key)
      .maybeSingle();

    if (serverError) return jsonResponse({ error: "Could not verify the server key." }, 500);
    if (!server) return jsonResponse({ error: "Invalid server API key" }, 401);

    const object = (params.get("object") ?? "").toLowerCase();
    const element = (params.get("element") ?? "").toLowerCase();
    const format = (params.get("format") ?? "").toLowerCase();
    const identifier = params.get("identifier");

    /* ------------------------------------------------------------------ */
    /* Votes: check / claim                                                 */
    /* ------------------------------------------------------------------ */
    if (object === "votes" && element === "claim") {
      const username = (params.get("username") ?? "").trim();
      if (!username) return jsonResponse({ error: "Missing required parameter: username" }, 400);

      const wantsJson = format === "json" || identifier !== null;
      const output = (status: number) =>
        wantsJson ? jsonResponse({ status, identifier: identifier ?? null }) : textResponse(String(status));

      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const isClaimAction = request.method === "POST" || params.get("action") === "post";

      // Match usernames case-insensitively in application code rather than with
      // ILIKE, so characters like "_" in a Hytale username are treated literally
      // and can never act as wildcards against another player's vote.
      const { data: recentVotes, error } = await supabase
        .from("votes")
        .select("id, voter_name, claimed")
        .eq("server_id", server.id)
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(5000);
      if (error) return jsonResponse({ error: "Could not look up votes." }, 500);

      const wanted = username.toLowerCase();
      const matches = ((recentVotes ?? []) as { id: number; voter_name: string; claimed: boolean }[]).filter(
        (vote) => vote.voter_name.toLowerCase() === wanted,
      );

      if (!isClaimAction) {
        const latest = matches[0];
        const status = !latest ? 0 : latest.claimed ? 2 : 1;
        return output(status);
      }

      const unclaimed = matches.find((vote) => !vote.claimed);
      if (!unclaimed) return output(0);

      const { error: updateError } = await supabase.from("votes").update({ claimed: true }).eq("id", unclaimed.id);
      if (updateError) return jsonResponse({ error: "Could not claim vote." }, 500);
      return output(1);
    }

    /* ------------------------------------------------------------------ */
    /* Server detail                                                        */
    /* ------------------------------------------------------------------ */
    if (object === "servers" && element === "detail") {
      const cache = "public, max-age=180";
      return jsonResponse(
        {
          id: server.id,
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
          url: `${request.nextUrl.origin}/server/${server.slug}`,
        },
        200,
        cache,
      );
    }

    /* ------------------------------------------------------------------ */
    /* Voters list                                                          */
    /* ------------------------------------------------------------------ */
    if (object === "servers" && element === "voters") {
      const month = params.get("month") === "previous" ? "previous" : "current";
      const now = new Date();
      const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (month === "previous" ? 1 : 0), 1));
      const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
      const limitRaw = Number.parseInt(params.get("limit") ?? "100", 10);
      const limit = Number.isFinite(limitRaw) ? Math.min(1000, Math.max(1, limitRaw)) : 100;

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
        "public, max-age=180",
      );
    }

    /* ------------------------------------------------------------------ */
    /* Votes list                                                           */
    /* ------------------------------------------------------------------ */
    if (object === "servers" && element === "votes") {
      const limitRaw = Number.parseInt(params.get("limit") ?? "100", 10);
      const limit = Number.isFinite(limitRaw) ? Math.min(1000, Math.max(1, limitRaw)) : 100;
      const nickname = (params.get("nickname") ?? "").trim();

      let query = supabase
        .from("votes")
        .select("voter_name, claimed, created_at")
        .eq("server_id", server.id)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (nickname) query = query.ilike("voter_name", nickname);

      const { data, error } = await query;
      if (error) return jsonResponse({ error: "Could not load votes." }, 500);
      const rows = ((data ?? []) as { voter_name: string; claimed: boolean; created_at: string }[]).map((vote) => ({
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
      return jsonResponse({ server: server.name, votes: rows }, 200, "public, max-age=180");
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
