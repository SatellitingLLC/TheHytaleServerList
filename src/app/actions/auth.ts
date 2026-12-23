"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl, getTurnstileSiteKey } from "@/lib/supabase/env";
import { safeNextPath } from "@/lib/utils";
import { escapeLikePattern } from "@/lib/validation";
import type { ActionState } from "@/lib/types";

const USERNAME_RE = /^[A-Za-z0-9_]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CAPTCHA_ERROR = "Security check failed. Please complete the verification and try again.";

function friendlyAuthError(error: { code?: string; message: string }) {
  if (error.code === "captcha_failed") return CAPTCHA_ERROR;
  const lower = error.message.toLowerCase();
  if (lower.includes("captcha")) return CAPTCHA_ERROR;
  if (lower.includes("invalid login credentials")) return "Incorrect email or password. Please try again.";
  if (lower.includes("email not confirmed")) return "Please confirm your email address before signing in.";
  if (lower.includes("already registered") || lower.includes("already been registered"))
    return "An account with that email already exists. Try signing in instead.";
  if (lower.includes("rate limit") || lower.includes("too many")) return "Too many attempts. Please wait a moment and try again.";
  if (lower.includes("password")) return "Password must be at least 8 characters long.";
  return "Something went wrong. Please try again.";
}

function readCaptchaToken(formData: FormData): { token?: string; error?: string } {
  const token = String(formData.get("captchaToken") ?? "").trim();
  if (!token && getTurnstileSiteKey()) {
    return { error: "Please complete the security check and try again." };
  }
  return token ? { token } : {};
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(String(formData.get("next") ?? ""), "/account");

  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (!password) return { error: "Enter your password." };
  const captcha = readCaptchaToken(formData);
  if (captcha.error) return { error: captcha.error };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: captcha.token ? { captchaToken: captcha.token } : undefined,
  });
  if (error) return { error: friendlyAuthError(error) };

  revalidatePath("/", "layout");
  redirect(next);
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const username = String(formData.get("username") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const accepted = formData.get("terms") === "on";
  const next = safeNextPath(String(formData.get("next") ?? ""), "/account");

  if (!USERNAME_RE.test(username)) {
    return { error: "Username must be 3–24 characters using letters, numbers or underscores." };
  }
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters long." };
  if (password !== confirm) return { error: "Passwords do not match." };
  if (!accepted) return { error: "Please agree to the Terms of Service and Privacy Policy." };
  const captcha = readCaptchaToken(formData);
  if (captcha.error) return { error: captcha.error };

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("profiles")
    .select("id")
    .ilike("username", escapeLikePattern(username))
    .maybeSingle();
  if (existing) return { error: "That username is already taken. Try another one." };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username, display_name: username },
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
      ...(captcha.token ? { captchaToken: captcha.token } : {}),
    },
  });

  if (error) return { error: friendlyAuthError(error) };

  if (data.session) {
    revalidatePath("/", "layout");
    redirect(next);
  }

  return {
    ok: true,
    message:
      "Account created! Check your inbox for a confirmation link, then sign in to finish setting up your profile.",
  };
}

export async function forgotPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  const captcha = readCaptchaToken(formData);
  if (captcha.error) return { error: captcha.error };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
    ...(captcha.token ? { captchaToken: captcha.token } : {}),
  });
  if (error) {
    if (error.message.toLowerCase().includes("rate limit")) {
      return { error: "Too many reset emails requested. Please wait a few minutes and try again." };
    }
    return { error: friendlyAuthError(error) };
  }

  return {
    ok: true,
    message: "If an account exists for that email, a password reset link is on its way. Check your inbox and spam folder.",
  };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 8) return { error: "Password must be at least 8 characters long." };
  if (password !== confirm) return { error: "Passwords do not match." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Your reset link has expired or was already used. Request a new one from the forgot password page." };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: friendlyAuthError(error) };

  redirect("/account?message=password-updated");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
