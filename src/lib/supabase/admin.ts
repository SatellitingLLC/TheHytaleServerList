import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { getServiceRoleKey, getSupabaseEnv } from "./env";

/**
 * Service-role client. Only ever import this from server-side code that must
 * bypass RLS (currently the vote API and sitemap). Never pass it to a client
 * component or expose the key with a NEXT_PUBLIC_ prefix.
 */
export function createAdminClient() {
  const { url } = getSupabaseEnv();
  const serviceKey = getServiceRoleKey();

  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured.");
  }

  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function hasServiceRoleKey() {
  return Boolean(getServiceRoleKey());
}
