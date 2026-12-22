import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { getSecretKey, getSupabaseEnv } from "./env";

/**
 * Secret-key client. Only ever import this from server-side code that must
 * bypass RLS (currently the admin server actions and the public API route).
 * Never pass it to a client component or expose the key with a NEXT_PUBLIC_ prefix.
 */
export function createAdminClient() {
  const { url } = getSupabaseEnv();
  const secretKey = getSecretKey();

  if (!secretKey) {
    throw new Error("SUPABASE_SECRET_KEY is not configured.");
  }

  return createSupabaseClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function hasSecretKey() {
  return Boolean(getSecretKey());
}
