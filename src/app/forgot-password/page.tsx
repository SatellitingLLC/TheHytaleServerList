import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/components/auth-forms";
import { getTurnstileSiteKey } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a password reset link for your Hytale Server List account.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter the email address linked to your account and we will send you a secure link to choose a new password."
    >
      <ForgotPasswordForm turnstileSiteKey={getTurnstileSiteKey()} />
    </AuthShell>
  );
}
