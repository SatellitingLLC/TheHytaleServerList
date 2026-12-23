import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/auth-forms";
import { getSession } from "@/lib/auth";
import { getTurnstileSiteKey } from "@/lib/supabase/env";
import { firstParam, type RawSearchParams } from "@/lib/search-params";
import { safeNextPath } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a free account on The Hytale Server List to save favourite servers and write reviews with other players.",
};

export default async function RegisterPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const sp = await searchParams;
  const next = safeNextPath(firstParam(sp.next), "/account");
  const session = await getSession();
  if (session) redirect(next);

  return (
    <AuthShell
      eyebrow="Join the community"
      title="Create your free account"
      description="Save servers to your favourites and write reviews with other players. Voting for servers never requires an account."
    >
      <RegisterForm next={next} turnstileSiteKey={getTurnstileSiteKey()} />
    </AuthShell>
  );
}
