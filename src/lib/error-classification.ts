/**
 * Client-safe helpers for deciding whether an error means the site's
 * database/network is unavailable (show the maintenance screen) or whether it
 * is an unexpected application error (show the friendly error fallback).
 *
 * This module must never import server-only code: it is shared by server data
 * loaders (to tag failures with a stable digest) and by client error
 * boundaries.
 */

/** Stable digest attached to server errors caused by an unreachable database. */
export const DB_UNAVAILABLE_DIGEST = "DB_UNAVAILABLE";

export type AppErrorKind = "maintenance" | "unexpected";

export type TaggedError = Error & { digest?: string; cause?: unknown };

type UnknownRecord = Record<string, unknown>;

type ErrorScan = {
  texts: string[];
  codes: string[];
  statuses: number[];
  digests: string[];
};

const MAX_DEPTH = 8;

/** libuv / undici / fetch network error codes that mean "cannot reach the service". */
const NETWORK_CODES = new Set([
  "ECONNREFUSED",
  "ECONNRESET",
  "ECONNABORTED",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EHOSTUNREACH",
  "ENETUNREACH",
  "ENETDOWN",
  "ENOTCONN",
  "ESHUTDOWN",
  "EPIPE",
  "ERR_SOCKET_CLOSED",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
  "UND_ERR_SOCKET",
  "UND_ERR_CLOSED",
  "UND_ERR_ABORTED",
  "CONNECTIONREFUSED",
  "CONNECTIONRESET",
  "CONNECTIONTIMEOUT",
  // Node/libuv numeric errno values (e.g. from happy-eyeballs AggregateError).
  "-111",
  "-104",
  "-103",
  "-110",
  "-3008",
  "-3001",
  "-113",
  "-101",
  "-100",
  "-107",
  "-32",
]);

/**
 * Lowercased message patterns produced by Node fetch/undici, PostgREST,
 * Supabase and common database drivers when the database or gateway is down.
 */
const UNAVAILABLE_PATTERNS: RegExp[] = [
  /fetch failed/,
  /failed to fetch/,
  /load failed/,
  /network\s*error/,
  /networkerror/,
  /network request failed/,
  /econnrefused|econnreset|econnaborted|etimedout|enotfound|eai_again|ehostunreach|enetunreach|enetdown|enotconn|eshutdown|epipe/,
  /socket hang up|other side closed|socket closed|und_err_/,
  /connection (?:terminated|refused|reset|timed out|closed|lost|error|aborted)/,
  /terminated unexpectedly/,
  /database client error|database unavailable|database connection|db connection/,
  /database system is (?:starting up|shutting down)|too many clients|remaining connection slots|cannot connect to server/,
  /can'?t reach database|p1001|p1017/,
  /service unavailable|temporarily unavailable|bad gateway|gateway timeout/,
  /upstream connect error|no healthy upstream|upstream request timeout|invalid response was received from the upstream server/,
  /supabase is not configured/,
  /timed?\s*out|timeouterror|connect timeout|request timeout|operation was aborted due to timeout/,
];

function scanError(value: unknown, scan: ErrorScan, seen: Set<object>, depth: number) {
  if (value == null || depth > MAX_DEPTH) return;

  if (typeof value === "string") {
    const text = value.trim().toLowerCase();
    if (text) scan.texts.push(text);
    return;
  }

  if (typeof value === "number") {
    scan.texts.push(String(value));
    return;
  }

  if (typeof value !== "object") return;
  if (seen.has(value)) return;
  seen.add(value);

  if (Array.isArray(value)) {
    for (const item of value.slice(0, 8)) scanError(item, scan, seen, depth + 1);
    return;
  }

  const record = value as UnknownRecord;

  for (const key of ["name", "message", "details", "hint", "type", "errno", "syscall"] as const) {
    const field = record[key];
    if (typeof field === "string" && field.trim()) {
      scan.texts.push(field.trim().toLowerCase());
    }
  }

  const code = record.code;
  if (typeof code === "string" && code.trim()) {
    scan.codes.push(code.trim().toUpperCase());
    scan.texts.push(code.trim().toLowerCase());
  } else if (typeof code === "number") {
    scan.codes.push(String(code));
    scan.texts.push(String(code));
  }

  const digest = record.digest;
  if (typeof digest === "string" && digest.trim()) {
    scan.digests.push(digest.trim().toUpperCase());
    scan.texts.push(digest.trim().toLowerCase());
  }

  for (const key of ["status", "statusCode"] as const) {
    const field = record[key];
    if (typeof field === "number" && Number.isFinite(field)) {
      scan.statuses.push(field);
    } else if (typeof field === "string" && /^\d{3}$/.test(field.trim())) {
      scan.statuses.push(Number(field.trim()));
    }
  }

  // Follow common error wrappers (Error.cause, AggregateError.errors, PostgREST envelopes).
  for (const key of ["cause", "error", "errors", "originalError", "innerError", "reason"] as const) {
    if (key in record) scanError(record[key], scan, seen, depth + 1);
  }
}

/**
 * True when an error looks like a database/network outage: tagged data-loader
 * errors, fetch/undici failures, connection resets/refusals/timeouts, PostgREST
 * or gateway 5xx responses, or a missing Supabase configuration.
 */
export function isDatabaseUnavailableError(error: unknown): boolean {
  if (error == null) return false;

  const scan: ErrorScan = { texts: [], codes: [], statuses: [], digests: [] };
  scanError(error, scan, new Set(), 0);

  if (scan.digests.includes(DB_UNAVAILABLE_DIGEST)) return true;
  if (scan.codes.some((code) => NETWORK_CODES.has(code))) return true;
  if (scan.statuses.some((status) => status === 502 || status === 503 || status === 504)) return true;
  return scan.texts.some((text) => UNAVAILABLE_PATTERNS.some((pattern) => pattern.test(text)));
}

export function classifyError(error: unknown): AppErrorKind {
  return isDatabaseUnavailableError(error) ? "maintenance" : "unexpected";
}

/** Opaque support reference for non-maintenance errors (never our internal tag). */
export function getErrorDigest(error: unknown): string | undefined {
  if (error && typeof error === "object" && "digest" in error) {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest === "string" && digest && digest !== DB_UNAVAILABLE_DIGEST) {
      return digest;
    }
  }
  return undefined;
}

/**
 * Wraps a failed data query in an Error. When the underlying failure looks like
 * a database/network outage the error carries a stable digest so the client
 * error boundary can still show the maintenance screen in production (where
 * Next.js redacts server error messages and only forwards `error.digest`).
 */
export function createDataLoadError(message: string, cause?: unknown): TaggedError {
  const error = new Error(message) as TaggedError;
  if (cause !== undefined) error.cause = cause;
  if (isDatabaseUnavailableError(cause) || isDatabaseUnavailableError(message)) {
    error.digest = DB_UNAVAILABLE_DIGEST;
  }
  return error;
}
