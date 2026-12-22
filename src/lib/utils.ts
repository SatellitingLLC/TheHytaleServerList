import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatNumber(value: number | null | undefined) {
  return numberFormatter.format(Math.round(Number(value ?? 0)));
}

const compactFormatter = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function formatCompact(value: number | null | undefined) {
  return compactFormatter.format(Number(value ?? 0));
}

export function formatDate(value: string | Date | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", opts ?? { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function formatDateTime(value: string | Date | null | undefined) {
  return formatDate(value, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function timeAgo(value: string | Date | null | undefined) {
  if (!value) return "never";
  const date = typeof value === "string" ? new Date(value) : value;
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 45) return "just now";
  if (seconds < 90) return "1 minute ago";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return days === 1 ? "1 day ago" : `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

export function sanitizeSearch(input: string) {
  return input.replace(/[%_,()"'\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
}

/** Canonical path for a blog article: /blog/<number>/<slug>. */
export function postPath(post: { post_number: number; slug: string }) {
  return `/blog/${post.post_number}/${post.slug}`;
}

/** Canonical path for a server detail page: /server/<number>/<slug>. */
export function serverPath(server: { server_number: number; slug: string }, suffix = "") {
  return `/server/${server.server_number}/${server.slug}${suffix}`;
}

/** Canonical path for a server vote page: /server/<number>/<slug>/vote. */
export function serverVotePath(server: { server_number: number; slug: string }) {
  return `${serverPath(server)}/vote`;
}

/** True for a valid positive int4 server-number URL segment (no leading zeros). */
export function isServerNumberSegment(value: string) {
  return /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 2147483647;
}

export function serverAddress(server: { ip: string; port?: number | null }) {
  return server.port ? `${server.ip}:${server.port}` : server.ip;
}

export function getInitials(name: string) {
  return name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "H";
}

const SAFE_NEXT_ORIGIN = "http://internal.invalid";

export function safeNextPath(next: string | null | undefined, fallback = "/account") {
  if (!next) return fallback;
  if (/[\u0000-\u001F\u007F]/.test(next)) return fallback;
  if (next.includes("\\")) return fallback;
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  try {
    const resolved = new URL(next, SAFE_NEXT_ORIGIN);
    if (resolved.origin !== SAFE_NEXT_ORIGIN) return fallback;
    if (!resolved.pathname.startsWith("/") || resolved.pathname.startsWith("//")) return fallback;
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return fallback;
  }
}

export function flagUrl(code: string, width: 20 | 40 | 80 | 160 = 40) {
  return `https://flagcdn.com/w${width}/${code.toLowerCase()}.png`;
}

export function versionToSlug(version: string) {
  return version.replace(/\./g, "_");
}

export function versionFromSlug(slug: string) {
  return slug.replace(/_/g, ".");
}

export function countryToSlug(country: string) {
  return slugify(country);
}

export function youtubeEmbed(url: string | null | undefined) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    let id: string | null = null;
    if (parsed.hostname.includes("youtu.be")) id = parsed.pathname.slice(1);
    else if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) id = parsed.pathname.split("/")[2] ?? null;
      else id = parsed.searchParams.get("v");
    }
    if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}`;
  } catch {
    return null;
  }
}

export function excerptFromMarkdown(markdown: string, max = 160) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

export function estimateReadMinutes(markdown: string) {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.min(60, Math.round(words / 200)));
}

export function medalClass(rank: number) {
  if (rank === 1) return "rank-gold";
  if (rank === 2) return "rank-silver";
  if (rank === 3) return "rank-bronze";
  return "";
}

export function titleCase(value: string) {
  return value.replace(/(^|\s|-)([a-z])/g, (_, sep: string, char: string) => `${sep}${char.toUpperCase()}`);
}

export function percentage(part: number, total: number) {
  if (!total) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}
