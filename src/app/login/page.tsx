import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/auth-forms";
import { getSession } from "@/lib/auth";
import { getTurnstileSiteKey } from "@/lib/supabase/env";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to The Hytale Server List to save servers, write reviews and manage your profile.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const sp = await searchParams;
  const next = safeNextPath(firstParam(sp.next), "/account");
  const session = await getSession();
  if (session) redirect(next);

  const errorParam = firstParam(sp.error);

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Pick up where you left off — manage your favourites, post reviews and support your favourite worlds."
    >
      {errorParam && (
        <div className="alert alert-warning mb-4 rounded-2xl text-sm" role="alert">
          <span>{errorParam}</span>
        </div>
      )}
      <LoginForm next={next} turnstileSiteKey={getTurnstileSiteKey()} />
    </AuthShell>
  );
}
