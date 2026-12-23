import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import {
  FAQ_BANK,
  SERVER_DESCRIPTION_MAX_WORDS,
  SERVER_FAQ_ANSWER_MAX_CHARS,
  SERVER_FAQ_MAX_ITEMS,
} from "@/lib/constants";
import { slugify } from "@/lib/utils";

const MAX_SLUG_LENGTH = 80;
const RESERVED_SLUGS = new Set(["vote", "add"]);
const MAX_SLUG_ATTEMPTS = 1000;
const SAFE_MEDIA_PATH_SEGMENT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

export type ServerFaqInput = {
  question: string;
  answer: string;
  sort_order: number;
};

export function countWords(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/** Returns a user-facing error when the description is too long, otherwise null. */
export function validateDescription(description: string): string | null {
  if (countWords(description) > SERVER_DESCRIPTION_MAX_WORDS) {
    return `Description is too long (${SERVER_DESCRIPTION_MAX_WORDS.toLocaleString("en-US")}-word limit).`;
  }
  return null;
}

function normalizeSlugBase(name: string): string {
  let base = slugify(name);
  if (!base) base = "server";
  if (RESERVED_SLUGS.has(base)) base = `${base}-server`;
  base = base.slice(0, MAX_SLUG_LENGTH).replace(/-+$/g, "");
  return base || "server";
}

function buildSlugCandidate(base: string, suffix: number): string {
  if (suffix === 1) return base;
  const suffixText = `-${suffix}`;
  const prefix = base.slice(0, MAX_SLUG_LENGTH - suffixText.length).replace(/-+$/g, "") || "server";
  return `${prefix}${suffixText}`;
}

/**
 * Derives a unique URL slug from the server name. Reserved route names are
 * suffixed with `-server`, collisions append `-2`, `-3`, ... and the result is
 * limited to 80 characters. Pass `excludeId` when editing a server so it does
 * not collide with itself.
 */
export async function generateUniqueServerSlug(
  supabase: SupabaseClient<Database>,
  name: string,
  options: { excludeId?: string | null } = {},
): Promise<string> {
  const base = normalizeSlugBase(name);

  for (let suffix = 1; suffix <= MAX_SLUG_ATTEMPTS; suffix += 1) {
    const candidate = buildSlugCandidate(base, suffix);
    let request = supabase.from("servers").select("id").eq("slug", candidate);
    if (options.excludeId) request = request.neq("id", options.excludeId);
    const { data, error } = await request.maybeSingle();
    if (error) {
      throw new Error(`Could not check slug availability (${error.code ?? "database error"}).`);
    }
    if (!data) return candidate;
  }

  throw new Error("Could not generate a unique server slug.");
}

function formText(value: FormDataEntryValue | undefined): string {
  return typeof value === "string" ? value : "";
}

/**
 * Parses repeated `faq_question` / `faq_answer` form fields in order. Blank
 * rows are ignored; questions must come from FAQ_BANK and be unique
 * (case-insensitive); answers have CRLF/CR newlines normalized to LF, are
 * trimmed plain text of 1–500 code points.
 */
export function parseFaqFields(
  formData: FormData,
): { ok: true; value: ServerFaqInput[] } | { ok: false; error: string } {
  const questions = formData.getAll("faq_question");
  const answers = formData.getAll("faq_answer");
  const rowCount = Math.max(questions.length, answers.length);
  const value: ServerFaqInput[] = [];
  const seenQuestions = new Set<string>();

  for (let index = 0; index < rowCount; index += 1) {
    const question = formText(questions[index]).trim();
    const answer = formText(answers[index]).replace(/\r\n?/g, "\n").trim();

    if (!question && !answer) continue;

    const rowNumber = value.length + 1;
    if (!question) {
      return { ok: false, error: `Choose a question for FAQ item ${rowNumber}.` };
    }
    if (!answer) {
      return { ok: false, error: `Enter an answer for FAQ item ${rowNumber}.` };
    }

    const bankItem = FAQ_BANK.find((item) => item.question === question);
    if (!bankItem) {
      return { ok: false, error: `Choose a question from the list for FAQ item ${rowNumber}.` };
    }

    const questionKey = bankItem.question.toLowerCase();
    if (seenQuestions.has(questionKey)) {
      return { ok: false, error: "Each FAQ question can only be used once." };
    }

    const answerLength = Array.from(answer).length;
    if (answerLength < 1 || answerLength > SERVER_FAQ_ANSWER_MAX_CHARS) {
      return {
        ok: false,
        error: `FAQ answers must be 1–${SERVER_FAQ_ANSWER_MAX_CHARS} characters.`,
      };
    }

    if (value.length >= SERVER_FAQ_MAX_ITEMS) {
      return { ok: false, error: `You can add up to ${SERVER_FAQ_MAX_ITEMS} FAQ items.` };
    }

    seenQuestions.add(questionKey);
    value.push({
      question: bankItem.question,
      answer,
      sort_order: value.length,
    });
  }

  return { ok: true, value };
}

/** Replaces all FAQ rows for a server; returns a user-safe error string or null. */
export async function replaceServerFaqs(
  supabase: SupabaseClient<Database>,
  serverId: string,
  faqs: ServerFaqInput[],
): Promise<string | null> {
  const { error: deleteError } = await supabase.from("server_faqs").delete().eq("server_id", serverId);
  if (deleteError) {
    console.error("Could not clear server FAQ:", deleteError.code ?? "database error");
    return "Could not save the FAQ. Please try again.";
  }

  if (faqs.length === 0) return null;

  const { error: insertError } = await supabase.from("server_faqs").insert(
    faqs.map((faq) => ({
      server_id: serverId,
      question: faq.question,
      answer: faq.answer,
      sort_order: faq.sort_order,
    })),
  );
  if (insertError) {
    console.error("Could not save server FAQ:", insertError.code ?? "database error");
    return "Could not save the FAQ. Please try again.";
  }

  return null;
}

/**
 * Extracts the Storage object path from a public `server-media` URL created
 * for a server banner/icon. Returns null for legacy/static/external URLs,
 * other buckets, malformed URLs or any path that is not a safe
 * `servers/<owner>/<file>` object key.
 */
export function extractServerMediaPath(value: string): string | null {
  if (!value) return null;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) return null;

  const prefix = `${base}/storage/v1/object/public/server-media/`;
  const trimmed = value.trim();
  if (!trimmed.startsWith(prefix)) return null;

  const rawPath = trimmed.slice(prefix.length);
  if (!rawPath || rawPath.length > 300 || rawPath.endsWith("/")) return null;

  let path: string;
  try {
    path = decodeURIComponent(rawPath);
  } catch {
    return null;
  }
  if (!path || path.length > 300 || path.includes("\\") || path.includes("..")) return null;

  const segments = path.split("/");
  if (segments.length !== 3 || segments[0] !== "servers") return null;
  if (
    !segments.every(
      (segment) =>
        segment !== "." &&
        segment !== ".." &&
        SAFE_MEDIA_PATH_SEGMENT_RE.test(segment),
    )
  ) {
    return null;
  }

  return path;
}

/**
 * Best-effort removal of uploaded `server-media` objects that are no longer
 * referenced by any `servers` row. Only public URLs under the configured
 * Supabase project's `server-media` bucket are considered; legacy/static and
 * external URLs are ignored. Never throws, so cleanup cannot fail the caller.
 */
export async function cleanupUnreferencedServerMedia(
  adminClient: SupabaseClient<Database>,
  urls: Array<string | null | undefined>,
): Promise<void> {
  try {
    const candidates = new Map<string, string>();
    for (const raw of urls) {
      if (typeof raw !== "string") continue;
      const url = raw.trim();
      if (!url) continue;
      const path = extractServerMediaPath(url);
      if (!path) continue;
      candidates.set(url, path);
    }
    if (candidates.size === 0) return;

    const referencedPaths = new Set<string>();
    const pathsToRemove = new Set<string>();

    for (const [url, path] of candidates) {
      try {
        const { data: bannerRefs, error: bannerError } = await adminClient
          .from("servers")
          .select("id")
          .eq("banner_url", url)
          .limit(1);
        if (bannerError) {
          console.error(
            "Could not check server banner references:",
            bannerError.code ?? bannerError.message ?? "database error",
          );
          referencedPaths.add(path);
          continue;
        }
        if (bannerRefs && bannerRefs.length > 0) {
          referencedPaths.add(path);
          continue;
        }

        const { data: iconRefs, error: iconError } = await adminClient
          .from("servers")
          .select("id")
          .eq("icon_url", url)
          .limit(1);
        if (iconError) {
          console.error(
            "Could not check server icon references:",
            iconError.code ?? iconError.message ?? "database error",
          );
          referencedPaths.add(path);
          continue;
        }
        if (iconRefs && iconRefs.length > 0) {
          referencedPaths.add(path);
          continue;
        }

        pathsToRemove.add(path);
      } catch (error) {
        referencedPaths.add(path);
        console.error(
          "Could not check server media references:",
          error instanceof Error ? error.message : "unknown error",
        );
      }
    }

    for (const path of referencedPaths) pathsToRemove.delete(path);
    if (pathsToRemove.size === 0) return;

    const { error: removeError } = await adminClient.storage
      .from("server-media")
      .remove([...pathsToRemove]);
    if (removeError) {
      console.error("Could not remove unused server media:", removeError.message);
    }
  } catch (error) {
    console.error(
      "Server media cleanup failed:",
      error instanceof Error ? error.message : "unknown error",
    );
  }
}

/** True for uploads created by `/api/uploads/server-image` for this user. */
export function isOwnedServerMediaUrl(value: string, userId: string): boolean {
  if (!value || !userId) return false;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) return false;

  const prefix = `${base}/storage/v1/object/public/server-media/servers/${userId}/`;
  if (!value.startsWith(prefix)) return false;

  const rest = value.slice(prefix.length);
  if (!rest || rest.length > 300 || rest.endsWith("/") || rest.includes("..")) return false;

  return rest
    .split("/")
    .every(
      (segment) =>
        segment !== "." &&
        segment !== ".." &&
        SAFE_MEDIA_PATH_SEGMENT_RE.test(segment),
    );
}

/**
 * Owner-supplied banner/icon URLs must be empty, a server-media upload under
 * the owner's folder, or the exact value already stored on the server (so
 * legacy static/external images are preserved while editing).
 */
export function validateOwnerServerImageUrl(
  value: string,
  options: { userId: string; existingValue?: string | null; label: string },
): { ok: true; value: string | null } | { ok: false; error: string } {
  const trimmed = value.trim();
  if (!trimmed) return { ok: true, value: null };

  if (options.existingValue && trimmed === options.existingValue) {
    return { ok: true, value: options.existingValue };
  }

  if (isOwnedServerMediaUrl(trimmed, options.userId)) {
    return { ok: true, value: trimmed };
  }

  return {
    ok: false,
    error: `${options.label} must be uploaded with the image uploader or left empty.`,
  };
}
