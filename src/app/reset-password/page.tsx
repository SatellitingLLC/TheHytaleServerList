import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { ResetPasswordForm } from "@/components/auth-forms";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for your Hytale Server List account.",
};

export default async function ResetPasswordPage() {
  const session = await getSession();

  return (
    <AuthShell
      eyebrow="Almost there"
      title="Choose a new password"
      description="Pick something strong and unique. You will be signed in automatically after saving it."
    >
      {session ? (
        <ResetPasswordForm />
      ) : (
        <div className="space-y-4 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-warning/15 text-warning">
            <KeyRound className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold">This reset link is invalid or expired</h2>
          <p className="text-sm leading-relaxed text-base-content/65">
            Password reset links can only be used once and expire after a short time. Request a fresh
            link and try again.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/forgot-password" className="btn btn-primary rounded-xl font-bold">
              Request a new link
            </Link>
            <Link href="/login" className="btn btn-outline rounded-xl font-bold">
              Back to sign in
            </Link>
          </div>
        </div>
      )}
    </AuthShell>
  );
}
