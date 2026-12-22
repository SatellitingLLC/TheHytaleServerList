import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { SessionInfo } from "@/lib/types";

/**
 * Returns the signed-in user and profile for the current request. Cached per
 * request so layouts, headers and pages share a single Supabase Auth lookup.
 */
export const getSession = cache(async (): Promise<SessionInfo | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email },
    profile: profile ?? null,
    isAdmin: profile?.role === "admin",
  };
});

export async function requireUser(nextPath = "/account") {
  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}

export async function requireAdmin(nextPath = "/admin") {
  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  if (!session.isAdmin) {
    redirect("/account?error=admin-only");
  }
  return session;
}
