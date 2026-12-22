import "server-only";

import {
  constants as cryptoConstants,
  createHmac,
  createPublicKey,
  publicEncrypt,
  type KeyObject,
} from "node:crypto";
import { promises as dns } from "node:dns";
import { connect, isIP, type Socket } from "node:net";
import {
  VOTIFIER_DEFAULT_PORT,
  VOTIFIER_PROTOCOLS,
  VOTIFIER_SERVICE_NAME,
  type VotifierProtocol,
} from "./votifier-shared";

export { VOTIFIER_DEFAULT_PORT, VOTIFIER_PROTOCOLS, VOTIFIER_SERVICE_NAME };
export type { VotifierProtocol };

/* -------------------------------------------------------------------------- */
/* Constants & errors                                                         */
/* -------------------------------------------------------------------------- */

const DEFAULT_TIMEOUT_MS = 3000;
const MIN_TIMEOUT_MS = 250;
const MAX_TIMEOUT_MS = 30000;
const V2_GREETING_MAX_BYTES = 1024;
const V2_RESPONSE_MAX_BYTES = 4096;
const V2_MESSAGE_MAX_BYTES = 16384;
const V1_PLAINTEXT_MAX_BYTES = 1024;
const MIN_RSA_BITS = 2048;
const MIN_TOKEN_LENGTH = 16;
const MAX_TOKEN_LENGTH = 512;
const MAX_USERNAME_LENGTH = 64;
const MAX_SERVICE_NAME_LENGTH = 128;
const V2_MAGIC = 0x733a;

/** Votifier payloads require a network address; local requests without proxy headers use this placeholder. */
export const VOTIFIER_FALLBACK_ADDRESS = "127.0.0.1";

export type VotifierErrorCode =
  | "INVALID_CONFIG"
  | "INVALID_HOST"
  | "INVALID_PORT"
  | "INVALID_PUBLIC_KEY"
  | "INVALID_TOKEN"
  | "INVALID_VOTE"
  | "BLOCKED_TARGET"
  | "DNS_ERROR"
  | "TIMEOUT"
  | "CONNECTION_ERROR"
  | "PROTOCOL_ERROR"
  | "REJECTED";

/** Typed, secret-free error thrown by the Votifier sender and validators. */
export class VotifierError extends Error {
  readonly code: VotifierErrorCode;

  constructor(code: VotifierErrorCode, message: string) {
    super(message);
    this.name = "VotifierError";
    this.code = code;
  }
}

export type VotifierConfig = {
  protocol: VotifierProtocol;
  host: string;
  port?: number;
  publicKey?: string | null;
  token?: string | null;
};

export type VotifierVote = {
  username: string;
  address: string;
  serviceName?: string;
  timestamp?: number;
};

export type SendVotifierVoteInput = VotifierConfig &
  VotifierVote & {
    timeoutMs?: number;
    /**
     * Test-only escape hatch. It is ignored unless
     * VOTIFIER_ALLOW_PRIVATE_HOSTS=true AND NODE_ENV !== "production".
     * Production vote delivery never sets this.
     */
    allowPrivateHosts?: boolean;
  };

export type VotifierSendResult = {
  ok: true;
  protocol: VotifierProtocol;
  status: "ok";
  host: string;
  port: number;
  deliveredAt: string;
};

/* -------------------------------------------------------------------------- */
/* Validation helpers (shared with admin actions)                             */
/* -------------------------------------------------------------------------- */

/** Validate and normalise a Votifier hostname or IP literal (syntax only). */
export function normalizeVotifierHost(rawHost: string): string {
  let host = typeof rawHost === "string" ? rawHost.trim() : "";
  if (!host) {
    throw new VotifierError("INVALID_HOST", "Enter a hostname or IP address for the Votifier listener.");
  }
  if (host.startsWith("[") && host.endsWith("]")) host = host.slice(1, -1);
  if (host.length > 253) {
    throw new VotifierError("INVALID_HOST", "Votifier host is too long (maximum 253 characters).");
  }
  if (/[\s/\\@?#%]/.test(host)) {
    throw new VotifierError("INVALID_HOST", "Enter a bare hostname or IP address (no scheme, port, path or spaces).");
  }
  if (isIP(host)) return host;

  const hostname = host.endsWith(".") ? host.slice(0, -1) : host;
  if (!hostname || hostname.length > 253) {
    throw new VotifierError("INVALID_HOST", "Enter a valid hostname or IP address.");
  }
  const labels = hostname.split(".");
  const labelRe = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
  if (labels.some((label) => !labelRe.test(label))) {
    throw new VotifierError("INVALID_HOST", "Enter a valid hostname or IP address.");
  }
  return hostname.toLowerCase();
}

/** Parse a Votifier TCP port (1–65535). Blank falls back to 8192. */
export function parseVotifierPort(value: unknown, fallback = VOTIFIER_DEFAULT_PORT): number {
  if (value === undefined || value === null || value === "") return fallback;
  const port = typeof value === "number" ? value : Number(String(value).trim());
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new VotifierError("INVALID_PORT", "Votifier port must be a whole number between 1 and 65535.");
  }
  return port;
}

/** Validate and trim a V2 shared secret (16–512 printable ASCII characters, no spaces). */
export function normalizeVotifierToken(rawToken: string): string {
  const token = typeof rawToken === "string" ? rawToken.trim() : "";
  if (!token) {
    throw new VotifierError("INVALID_TOKEN", "Generate or paste a V2 token for this server.");
  }
  if (token.length < MIN_TOKEN_LENGTH) {
    throw new VotifierError("INVALID_TOKEN", `V2 token must be at least ${MIN_TOKEN_LENGTH} characters long.`);
  }
  if (token.length > MAX_TOKEN_LENGTH) {
    throw new VotifierError("INVALID_TOKEN", `V2 token must be at most ${MAX_TOKEN_LENGTH} characters long.`);
  }
  if (!/^[\x21-\x7E]+$/.test(token)) {
    throw new VotifierError("INVALID_TOKEN", "V2 token may only contain printable ASCII characters without spaces.");
  }
  return token;
}

/**
 * Validate an RSA public key for V1 and return a normalised SPKI PEM.
 * Accepts PEM (SPKI or PKCS#1) or bare base64. Requires an RSA key of at
 * least 2048 bits.
 */
export function validateVotifierPublicKey(rawKey: string): string {
  const input = typeof rawKey === "string" ? rawKey.trim() : "";
  if (!input) {
    throw new VotifierError("INVALID_PUBLIC_KEY", "Paste the V1 RSA public key from your listener mod (rsa/public.key).");
  }
  if (input.length > 8192) {
    throw new VotifierError("INVALID_PUBLIC_KEY", "V1 RSA public key is too long.");
  }
  if (/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(input)) {
    throw new VotifierError("INVALID_PUBLIC_KEY", "Paste the public key (public.key), never a private key.");
  }

  let keyObject: KeyObject;
  try {
    if (input.includes("-----BEGIN")) {
      keyObject = createPublicKey(input);
    } else {
      const compact = input.replace(/\s+/g, "");
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compact) || compact.length % 4 !== 0) {
        throw new Error("Invalid base64 public key");
      }
      const der = Buffer.from(compact, "base64");
      if (der.length === 0) throw new Error("Empty public key");
      try {
        keyObject = createPublicKey({ key: der, format: "der", type: "spki" });
      } catch {
        keyObject = createPublicKey({ key: der, format: "der", type: "pkcs1" });
      }
    }
  } catch {
    throw new VotifierError("INVALID_PUBLIC_KEY", "V1 public key is not a valid RSA public key.");
  }

  if (keyObject.type !== "public" || keyObject.asymmetricKeyType !== "rsa") {
    throw new VotifierError("INVALID_PUBLIC_KEY", "V1 public key must be an RSA public key.");
  }
  const bits = keyObject.asymmetricKeyDetails?.modulusLength ?? 0;
  if (bits < MIN_RSA_BITS) {
    throw new VotifierError("INVALID_PUBLIC_KEY", `V1 RSA public key must be at least ${MIN_RSA_BITS} bits.`);
  }
  const pem = keyObject.export({ type: "spki", format: "pem" });
  return (typeof pem === "string" ? pem : pem.toString("utf8")).trim();
}

/** True when the value is a plain IPv4/IPv6 literal (no zone id). */
export function isValidVoterAddress(rawAddress: string): boolean {
  const value = typeof rawAddress === "string" ? rawAddress.trim() : "";
  return value.length > 0 && value.length <= 64 && !value.includes("%") && isIP(value) !== 0;
}

/**
 * Normalise the voter's network address for Votifier payloads. Invalid or
 * missing values (for example "local" when no trusted proxy headers exist)
 * fall back to 127.0.0.1. The raw address is never stored by this site.
 */
export function normalizeVoterAddress(rawAddress: string | null | undefined): string {
  const value = typeof rawAddress === "string" ? rawAddress.trim() : "";
  const lower = value.toLowerCase();
  if (lower.startsWith("::ffff:")) {
    const mapped = value.slice(7);
    if (isIP(mapped) === 4) return mapped;
  }
  return isValidVoterAddress(value) ? value : VOTIFIER_FALLBACK_ADDRESS;
}

/* -------------------------------------------------------------------------- */
/* SSRF protection                                                            */
/* -------------------------------------------------------------------------- */

const IPV4_CIDRS: ReadonlyArray<readonly [string, number]> = [
  ["0.0.0.0", 8], // unspecified / current network
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // CGNAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local (incl. cloud metadata)
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // documentation
  ["192.88.99.0", 24], // 6to4 relay anycast (deprecated)
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved / broadcast
];

const BLOCKED_IPV4_RANGES: ReadonlyArray<readonly [number, number]> = IPV4_CIDRS.map(
  ([base, prefix]) => {
    const network = parseIpv4(base);
    if (network === null) throw new Error(`Invalid IPv4 range ${base}`);
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    return [(network & mask) >>> 0, mask] as const;
  },
);

const BLOCKED_IPV6_RANGES: ReadonlyArray<{ network: bigint; mask: bigint }> = [
  "::/96", // unspecified, loopback, IPv4-compatible
  "::ffff:0:0/96", // IPv4-mapped
  "64:ff9b::/96", // NAT64 well-known prefix
  "64:ff9b:1::/48", // local-use NAT64
  "100::/64", // discard-only
  "2001::/23", // IETF protocol assignments (Teredo, benchmarking, ORCHID)
  "2001:db8::/32", // documentation
  "2002::/16", // 6to4
  "3fff::/20", // documentation
  "5f00::/16", // SRv6 SIDs
  "fc00::/7", // unique local
  "fe80::/10", // link-local
  "fec0::/10", // site-local (deprecated)
  "ff00::/8", // multicast
].map((prefix) => {
  const [address, bitsRaw] = prefix.split("/");
  const bits = Number(bitsRaw);
  const value = parseIpv6(address);
  if (value === null || !Number.isInteger(bits) || bits < 0 || bits > 128) {
    throw new Error(`Invalid IPv6 range ${prefix}`);
  }
  const all = (1n << 128n) - 1n;
  const mask = bits === 0 ? 0n : all ^ ((1n << BigInt(128 - bits)) - 1n);
  return { network: value & mask, mask };
});

function parseIpv4(address: string): number | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value >>> 0;
}

function parseIpv6(address: string): bigint | null {
  let input = address.trim().toLowerCase();
  if (!input || input.includes("%")) return null;

  const lastColon = input.lastIndexOf(":");
  if (lastColon !== -1 && input.slice(lastColon + 1).includes(".")) {
    const v4 = parseIpv4(input.slice(lastColon + 1));
    if (v4 === null) return null;
    const hi = ((v4 >>> 16) & 0xffff).toString(16);
    const lo = (v4 & 0xffff).toString(16);
    input = `${input.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const firstDouble = input.indexOf("::");
  if (firstDouble !== -1 && input.indexOf("::", firstDouble + 2) !== -1) return null;

  let groups: string[];
  if (firstDouble !== -1) {
    const left = input.slice(0, firstDouble);
    const right = input.slice(firstDouble + 2);
    const leftGroups = left ? left.split(":") : [];
    const rightGroups = right ? right.split(":") : [];
    const missing = 8 - (leftGroups.length + rightGroups.length);
    if (missing < 1) return null;
    groups = [...leftGroups, ...Array<string>(missing).fill("0"), ...rightGroups];
  } else {
    groups = input.split(":");
    if (groups.length !== 8) return null;
  }

  let value = 0n;
  for (const group of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(group)) return null;
    value = (value << 16n) | BigInt(Number.parseInt(group, 16));
  }
  return value;
}

/** True for loopback, private, link-local, CGNAT, multicast, unspecified, reserved or invalid addresses. */
export function isBlockedVotifierAddress(address: string): boolean {
  const value = typeof address === "string" ? address.trim() : "";
  const family = isIP(value);
  if (family === 4) {
    const parsed = parseIpv4(value);
    if (parsed === null) return true;
    return BLOCKED_IPV4_RANGES.some(([network, mask]) => ((parsed & mask) >>> 0) === network);
  }
  if (family === 6) {
    const parsed = parseIpv6(value);
    if (parsed === null) return true;
    return BLOCKED_IPV6_RANGES.some(({ network, mask }) => (parsed & mask) === network);
  }
  return true;
}

function allowPrivateHostsForTest(requested: boolean | undefined): boolean {
  return (
    requested === true &&
    process.env.VOTIFIER_ALLOW_PRIVATE_HOSTS === "true" &&
    process.env.NODE_ENV !== "production"
  );
}

export type ResolvedVotifierTarget = {
  host: string;
  address: string;
  family: 4 | 6;
  port: number;
};

export type ResolveVotifierTargetInput = {
  host: string;
  port?: number;
  timeoutMs?: number;
  /** Test-only; see allowPrivateHostsForTest. */
  allowPrivateHosts?: boolean;
};

/**
 * Resolve a Votifier host and enforce SSRF/port rules. All DNS answers must
 * be public addresses; the caller connects to the validated resolved IP.
 */
export async function resolveVotifierTarget(input: ResolveVotifierTargetInput): Promise<ResolvedVotifierTarget> {
  const host = normalizeVotifierHost(input.host);
  const port = parseVotifierPort(input.port);
  const timeoutMs = clampTimeout(input.timeoutMs);
  const allowPrivate = allowPrivateHostsForTest(input.allowPrivateHosts);

  if (!allowPrivate && port < 1024) {
    throw new VotifierError("INVALID_PORT", "Votifier port must be 1024 or higher.");
  }

  let addresses: Array<{ address: string; family: number }>;
  const literalFamily = isIP(host);
  if (literalFamily) {
    addresses = [{ address: host, family: literalFamily }];
  } else {
    try {
      addresses = await withTimeout(
        dns.lookup(host, { all: true, verbatim: true }),
        timeoutMs,
        () => new VotifierError("TIMEOUT", "Timed out resolving the Votifier host."),
      );
    } catch (error) {
      if (error instanceof VotifierError) throw error;
      throw new VotifierError("DNS_ERROR", `Could not resolve Votifier host "${host}".`);
    }
  }

  if (!addresses.length) {
    throw new VotifierError("DNS_ERROR", `Could not resolve Votifier host "${host}".`);
  }

  if (!allowPrivate) {
    for (const entry of addresses) {
      if (isBlockedVotifierAddress(entry.address)) {
        throw new VotifierError(
          "BLOCKED_TARGET",
          "Votifier host resolves to a private, loopback, link-local or reserved address.",
        );
      }
    }
  }

  const chosen = addresses.find((entry) => entry.family === 4) ?? addresses[0];
  return {
    host,
    address: chosen.address,
    family: isIP(chosen.address) === 6 ? 6 : 4,
    port,
  };
}

/* -------------------------------------------------------------------------- */
/* Network helpers                                                            */
/* -------------------------------------------------------------------------- */

function clampTimeout(timeoutMs: number | undefined): number {
  if (timeoutMs === undefined || !Number.isFinite(timeoutMs)) return DEFAULT_TIMEOUT_MS;
  return Math.min(MAX_TIMEOUT_MS, Math.max(MIN_TIMEOUT_MS, Math.floor(timeoutMs)));
}

function withTimeout<T>(promise: Promise<T>, ms: number, onTimeout: () => Error): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(onTimeout()), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function describeSocketError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  switch (code) {
    case "ECONNREFUSED":
      return "connection refused";
    case "ECONNRESET":
      return "connection reset";
    case "EHOSTUNREACH":
      return "host unreachable";
    case "ENETUNREACH":
      return "network unreachable";
    case "ETIMEDOUT":
      return "connection timed out";
    case "ENOTFOUND":
      return "host not found";
    case "EAI_AGAIN":
      return "temporary DNS failure";
    default:
      return "connection failed";
  }
}

function connectVotifierSocket(target: ResolvedVotifierTarget, timeoutMs: number): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host: target.address, port: target.port, family: target.family });
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(new VotifierError("TIMEOUT", "Timed out connecting to the Votifier listener."));
    }, timeoutMs);

    const cleanup = () => {
      clearTimeout(timer);
      socket.removeListener("connect", onConnect);
      socket.removeListener("error", onError);
    };
    const onConnect = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(socket);
    };
    const onError = (error: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      socket.destroy();
      reject(
        new VotifierError(
          "CONNECTION_ERROR",
          `Could not connect to the Votifier listener (${describeSocketError(error)}).`,
        ),
      );
    };
    socket.once("connect", onConnect);
    socket.once("error", onError);
  });
}

function sanitizeRemoteMessage(value: string): string {
  return value
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

function redactSecret(value: string, secret: string): string {
  if (!secret) return value;
  return value.split(secret).join("[redacted]");
}

function validateVoteFields(input: VotifierVote): {
  username: string;
  address: string;
  serviceName: string;
  timestamp: number;
} {
  const username = typeof input.username === "string" ? input.username.trim() : "";
  if (!username || username.length > MAX_USERNAME_LENGTH || /[\u0000-\u001f\u007f]/.test(username)) {
    throw new VotifierError("INVALID_VOTE", "Vote username is missing or invalid.");
  }
  const address = typeof input.address === "string" ? input.address.trim() : "";
  if (!isValidVoterAddress(address)) {
    throw new VotifierError("INVALID_VOTE", "Vote address must be a valid IPv4 or IPv6 address.");
  }
  const serviceName =
    input.serviceName === undefined ? VOTIFIER_SERVICE_NAME : String(input.serviceName).trim();
  if (
    !serviceName ||
    serviceName.length > MAX_SERVICE_NAME_LENGTH ||
    /[\u0000-\u001f\u007f]/.test(serviceName)
  ) {
    throw new VotifierError("INVALID_VOTE", "Votifier service name is missing or invalid.");
  }
  const timestamp = input.timestamp === undefined ? Date.now() : input.timestamp;
  if (!Number.isSafeInteger(timestamp) || timestamp <= 0) {
    throw new VotifierError("INVALID_VOTE", "Vote timestamp is invalid.");
  }
  return { username, address, serviceName, timestamp };
}

/* -------------------------------------------------------------------------- */
/* Votifier v2 (token + HMAC-SHA256 + challenge/ack)                          */
/* -------------------------------------------------------------------------- */

function parseV2Response(raw: string, token: string): void {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new VotifierError("PROTOCOL_ERROR", "Votifier v2 listener sent an empty response.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new VotifierError("PROTOCOL_ERROR", "Votifier v2 listener sent an invalid JSON response.");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new VotifierError("PROTOCOL_ERROR", "Votifier v2 listener sent an unexpected response.");
  }
  const body = parsed as Record<string, unknown>;
  if (typeof body.status !== "string") {
    throw new VotifierError("PROTOCOL_ERROR", "Votifier v2 listener response did not include a status.");
  }
  if (body.status.trim().toLowerCase() === "ok") return;

  const detailSource =
    (typeof body.error === "string" && body.error.trim()) ||
    (typeof body.message === "string" && body.message.trim()) ||
    body.status;
  const detail = redactSecret(sanitizeRemoteMessage(String(detailSource)), token);
  throw new VotifierError(
    "REJECTED",
    `Votifier listener rejected the vote${detail ? `: ${detail}` : ""}.`,
  );
}

function exchangeV2(
  socket: Socket,
  params: {
    username: string;
    address: string;
    serviceName: string;
    timestamp: number;
    token: string;
    timeoutMs: number;
  },
): Promise<void> {
  return new Promise((resolve, reject) => {
    let settled = false;
    let phase: "greeting" | "response" = "greeting";
    let buffer = Buffer.alloc(0);

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.removeListener("data", onData);
      socket.removeListener("error", onError);
      socket.removeListener("close", onDisconnect);
      socket.removeListener("end", onDisconnect);
      socket.removeListener("timeout", onTimeout);
      socket.destroy();
      if (error) reject(error);
      else resolve();
    };

    const timer = setTimeout(() => {
      finish(
        new VotifierError(
          "TIMEOUT",
          phase === "greeting"
            ? "Timed out waiting for the Votifier v2 greeting."
            : "Timed out waiting for the Votifier v2 response.",
        ),
      );
    }, params.timeoutMs);

    const onTimeout = () => {
      finish(
        new VotifierError(
          "TIMEOUT",
          phase === "greeting"
            ? "Timed out waiting for the Votifier v2 greeting."
            : "Timed out waiting for the Votifier v2 response.",
        ),
      );
    };

    const onError = (error: Error) => {
      finish(
        new VotifierError(
          "CONNECTION_ERROR",
          `Connection to the Votifier listener failed (${describeSocketError(error)}).`,
        ),
      );
    };

    const sendFrame = (challenge: string) => {
      const payload = JSON.stringify({
        serviceName: params.serviceName,
        username: params.username,
        address: params.address,
        timestamp: params.timestamp,
        challenge,
      });
      const signature = createHmac("sha256", params.token).update(payload, "utf8").digest("base64");
      const message = JSON.stringify({ payload, signature });
      const messageBytes = Buffer.from(message, "utf8");
      if (messageBytes.length > V2_MESSAGE_MAX_BYTES) {
        finish(new VotifierError("PROTOCOL_ERROR", "Votifier v2 vote packet exceeds the size limit."));
        return;
      }
      const frame = Buffer.allocUnsafe(4 + messageBytes.length);
      frame.writeUInt16BE(V2_MAGIC, 0);
      frame.writeUInt16BE(messageBytes.length, 2);
      messageBytes.copy(frame, 4);
      socket.write(frame, (error) => {
        if (error) {
          finish(
            new VotifierError(
              "CONNECTION_ERROR",
              `Could not send the Votifier v2 vote (${describeSocketError(error)}).`,
            ),
          );
        }
      });
    };

    const handleGreeting = (line: string) => {
      const tokens = line.trim().split(/\s+/);
      if (tokens.length !== 3 || tokens[0] !== "VOTIFIER" || tokens[1] !== "2") {
        finish(new VotifierError("PROTOCOL_ERROR", "Unexpected Votifier v2 greeting from the listener."));
        return;
      }
      const challenge = tokens[2];
      if (!/^[\x21-\x7E]{1,128}$/.test(challenge)) {
        finish(new VotifierError("PROTOCOL_ERROR", "Votifier v2 listener sent an invalid challenge."));
        return;
      }
      phase = "response";
      buffer = Buffer.alloc(0);
      sendFrame(challenge);
    };

    const handleResponse = (raw: string) => {
      try {
        parseV2Response(raw, params.token);
        finish();
      } catch (error) {
        finish(
          error instanceof VotifierError
            ? error
            : new VotifierError("PROTOCOL_ERROR", "Unexpected Votifier v2 response."),
        );
      }
    };

    const onData = (chunk: Buffer) => {
      if (settled) return;
      buffer = Buffer.concat([buffer, chunk]);
      if (phase === "greeting") {
        if (buffer.length > V2_GREETING_MAX_BYTES) {
          finish(new VotifierError("PROTOCOL_ERROR", "Votifier v2 greeting is too large."));
          return;
        }
        const newline = buffer.indexOf(0x0a);
        if (newline === -1) return;
        const line = buffer.subarray(0, newline).toString("utf8").replace(/\r$/, "");
        handleGreeting(line);
        return;
      }

      if (buffer.length > V2_RESPONSE_MAX_BYTES) {
        finish(new VotifierError("PROTOCOL_ERROR", "Votifier v2 response is too large."));
        return;
      }
      const newline = buffer.indexOf(0x0a);
      if (newline !== -1) {
        handleResponse(buffer.subarray(0, newline).toString("utf8").replace(/\r$/, ""));
        return;
      }
      // Some listeners keep the socket open without a trailing newline.
      const text = buffer.toString("utf8").trim();
      if (text.startsWith("{") && text.endsWith("}")) {
        try {
          JSON.parse(text);
        } catch {
          return;
        }
        handleResponse(text);
      }
    };

    const onDisconnect = () => {
      if (settled) return;
      if (phase === "greeting") {
        finish(
          new VotifierError(
            "PROTOCOL_ERROR",
            "Votifier listener closed the connection before sending a greeting.",
          ),
        );
        return;
      }
      const text = buffer.toString("utf8").trim();
      if (!text) {
        finish(
          new VotifierError("PROTOCOL_ERROR", "Votifier listener closed the connection without a response."),
        );
        return;
      }
      handleResponse(text);
    };

    socket.setTimeout(params.timeoutMs);
    socket.on("timeout", onTimeout);
    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("close", onDisconnect);
    socket.on("end", onDisconnect);
  });
}

async function sendV2(
  target: ResolvedVotifierTarget,
  params: {
    username: string;
    address: string;
    serviceName: string;
    timestamp: number;
    token: string;
    timeoutMs: number;
  },
): Promise<void> {
  const socket = await connectVotifierSocket(target, params.timeoutMs);
  await exchangeV2(socket, params);
}

/* -------------------------------------------------------------------------- */
/* Votifier v1 (legacy RSA)                                                   */
/* -------------------------------------------------------------------------- */

function encryptV1Packet(
  params: { username: string; address: string; serviceName: string; timestamp: number },
  publicKeyPem: string,
): Buffer {
  const plaintext = `VOTE\n${params.serviceName}\n${params.username}\n${params.address}\n${params.timestamp}\n`;
  const plaintextBytes = Buffer.from(plaintext, "utf8");
  if (plaintextBytes.length > V1_PLAINTEXT_MAX_BYTES) {
    throw new VotifierError("INVALID_VOTE", "Votifier v1 vote packet is too large.");
  }
  const keyObject = createPublicKey(publicKeyPem);
  const bits = keyObject.asymmetricKeyDetails?.modulusLength ?? 0;
  const keyBytes = Math.ceil(bits / 8);
  if (keyBytes <= 11 || plaintextBytes.length > keyBytes - 11) {
    throw new VotifierError("INVALID_VOTE", "Vote packet is too large for the V1 RSA public key.");
  }
  try {
    return publicEncrypt(
      { key: keyObject, padding: cryptoConstants.RSA_PKCS1_PADDING },
      plaintextBytes,
    );
  } catch {
    throw new VotifierError("INVALID_PUBLIC_KEY", "Could not encrypt the vote with the V1 RSA public key.");
  }
}

function sendV1(
  target: ResolvedVotifierTarget,
  params: {
    username: string;
    address: string;
    serviceName: string;
    timestamp: number;
    publicKeyPem: string;
    timeoutMs: number;
  },
): Promise<void> {
  const encrypted = encryptV1Packet(params, params.publicKeyPem);

  return new Promise((resolve, reject) => {
    const socket = connect({ host: target.address, port: target.port, family: target.family });
    let settled = false;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.removeListener("connect", onConnect);
      socket.removeListener("error", onError);
      socket.destroy();
      if (error) reject(error);
      else resolve();
    };

    const timer = setTimeout(() => {
      finish(new VotifierError("TIMEOUT", "Timed out sending the Votifier v1 vote."));
    }, params.timeoutMs);

    const onConnect = () => {
      socket.end(encrypted, (error?: Error) => {
        if (error) {
          finish(
            new VotifierError(
              "CONNECTION_ERROR",
              `Could not send the Votifier v1 vote (${describeSocketError(error)}).`,
            ),
          );
          return;
        }
        // V1 has no acknowledgement; a completed write is best-effort success.
        finish();
      });
    };

    const onError = (error: Error) => {
      finish(
        new VotifierError(
          "CONNECTION_ERROR",
          `Could not connect to the Votifier listener (${describeSocketError(error)}).`,
        ),
      );
    };

    socket.once("connect", onConnect);
    socket.once("error", onError);
  });
}

/* -------------------------------------------------------------------------- */
/* Public sender                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Push one vote to a server's Votifier listener. V2 is preferred (token +
 * HMAC-SHA256 + challenge/ack); V1 (legacy RSA PKCS#1 v1.5) is best-effort
 * after the encrypted packet is written because the protocol has no ack.
 *
 * Throws VotifierError with a safe, secret-free message on failure.
 */
export async function sendVotifierVote(input: SendVotifierVoteInput): Promise<VotifierSendResult> {
  if (input.protocol !== "v1" && input.protocol !== "v2") {
    throw new VotifierError("INVALID_CONFIG", "Unsupported Votifier protocol.");
  }
  const timeoutMs = clampTimeout(input.timeoutMs);
  const host = normalizeVotifierHost(input.host);
  const port = parseVotifierPort(input.port);
  const allowPrivate = allowPrivateHostsForTest(input.allowPrivateHosts);
  if (!allowPrivate && port < 1024) {
    throw new VotifierError("INVALID_PORT", "Votifier port must be 1024 or higher.");
  }
  const vote = validateVoteFields(input);

  let token: string | null = null;
  let publicKeyPem: string | null = null;
  if (input.protocol === "v2") {
    token = normalizeVotifierToken(input.token ?? "");
  } else {
    publicKeyPem = validateVotifierPublicKey(input.publicKey ?? "");
  }

  const target = await resolveVotifierTarget({
    host,
    port,
    timeoutMs,
    allowPrivateHosts: input.allowPrivateHosts,
  });

  if (input.protocol === "v2" && token) {
    await sendV2(target, { ...vote, token, timeoutMs });
  } else if (input.protocol === "v1" && publicKeyPem) {
    await sendV1(target, { ...vote, publicKeyPem, timeoutMs });
  } else {
    throw new VotifierError("INVALID_CONFIG", "Incomplete Votifier configuration.");
  }

  return {
    ok: true,
    protocol: input.protocol,
    status: "ok",
    host,
    port,
    deliveredAt: new Date().toISOString(),
  };
}
