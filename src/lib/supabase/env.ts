import { DB_UNAVAILABLE_DIGEST } from "@/lib/error-classification";

/**
 * Centralised environment access. The app intentionally has no demo or
 * in-memory fallback: it requires a configured Supabase project.
 *
 * Supabase's current key names are publishable/secret. Legacy anon and
 * service-role key names remain accepted as fallbacks for existing deployments.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    const error = new Error(
      "Supabase is not configured. Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (run `npm run db:start` + `npm run db:status` for local values).",
    ) as Error & { digest?: string };
    // Tag as an availability problem so error boundaries can show the
    // maintenance screen even when production hides the error message.
    error.digest = DB_UNAVAILABLE_DIGEST;
    throw error;
  }

  return { url, publishableKey };
}

export function getSecretKey() {
  return (
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    null
  );
}

export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function getTurnstileSiteKey() {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || null;
}
