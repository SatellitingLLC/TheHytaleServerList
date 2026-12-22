"use client";

import { useActionState, useId, useState } from "react";
import Link from "next/link";
import { AtSign, Eye, EyeOff, KeyRound, Lock, MailCheck, UserRound } from "lucide-react";
import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  resetPasswordAction,
} from "@/app/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { TurnstileCaptcha } from "@/components/turnstile-captcha";
import type { ActionState } from "@/lib/types";

const initialState: ActionState = {};

type AuthFormProps = {
  next?: string;
  turnstileSiteKey?: string | null;
};

function PasswordField({
  name,
  label,
  placeholder = "••••••••",
  autoComplete,
  hint,
}: {
  name: string;
  label: string;
  placeholder?: string;
  autoComplete?: string;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  return (
    <div className="form-control block">
      <label htmlFor={inputId} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
        <Lock className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          name={name}
          required
          minLength={8}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-describedby={hint ? hintId : undefined}
          className="grow bg-transparent text-sm outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          className="btn btn-ghost btn-xs btn-circle"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={inputId}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </span>
      {hint && (
        <span id={hintId} className="mt-1.5 block text-xs text-base-content/65">
          {hint}
        </span>
      )}
    </div>
  );
}

export function LoginForm({ next = "/account", turnstileSiteKey = null }: AuthFormProps) {
  const [state, formAction] = useActionState(loginAction, initialState);
  const [captchaReady, setCaptchaReady] = useState(false);
  const captchaRequired = Boolean(turnstileSiteKey);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}
      <label className="form-control block">
        <span className="mb-2 block text-sm font-bold">Email address</span>
        <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
          <AtSign className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            className="grow bg-transparent text-sm outline-none"
          />
        </span>
      </label>
      <PasswordField name="password" label="Password" autoComplete="current-password" />
      <div className="flex items-center justify-end">
        <Link href="/forgot-password" className="text-xs font-bold text-primary hover:underline">
          Forgot your password?
        </Link>
      </div>
      <TurnstileCaptcha
        siteKey={turnstileSiteKey}
        action="login"
        resetSignal={state}
        onReadyChange={setCaptchaReady}
      />
      <SubmitButton
        className="btn-primary btn-block rounded-xl font-bold"
        pendingText="Signing in…"
        disabled={captchaRequired && !captchaReady}
      >
        <KeyRound className="h-4 w-4" aria-hidden="true" /> Sign in
      </SubmitButton>
      <p className="text-center text-sm text-base-content/60">
        New to the list?{" "}
        <Link href={`/register${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next = "/account", turnstileSiteKey = null }: AuthFormProps) {
  const [state, formAction] = useActionState(registerAction, initialState);
  const [captchaReady, setCaptchaReady] = useState(false);
  const captchaRequired = Boolean(turnstileSiteKey);

  if (state.ok && state.message) {
    return (
      <div className="space-y-4 text-center" role="status">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/12 text-primary">
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 className="font-display text-2xl font-bold">Check your inbox</h3>
        <p className="text-sm leading-relaxed text-base-content/65">{state.message}</p>
        <Link href="/login" className="btn btn-primary rounded-xl font-bold">
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}
      <label className="form-control block">
        <span className="mb-2 block text-sm font-bold">Username</span>
        <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
          <UserRound className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          <input
            type="text"
            name="username"
            required
            minLength={3}
            maxLength={24}
            pattern="[A-Za-z0-9_]{3,24}"
            placeholder="e.g. Orbiter_42"
            autoComplete="username"
            className="grow bg-transparent text-sm outline-none"
          />
        </span>
        <span className="mt-1.5 block text-xs text-base-content/65">
          3–24 characters. Letters, numbers and underscores only.
        </span>
      </label>
      <label className="form-control block">
        <span className="mb-2 block text-sm font-bold">Email address</span>
        <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
          <AtSign className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            className="grow bg-transparent text-sm outline-none"
          />
        </span>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordField name="password" label="Password" autoComplete="new-password" hint="At least 8 characters." />
        <PasswordField name="confirm" label="Confirm password" autoComplete="new-password" />
      </div>
      <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-base-content/65">
        <input type="checkbox" name="terms" required className="checkbox checkbox-primary checkbox-sm mt-0.5 rounded-md" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="font-bold text-primary hover:underline" target="_blank">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-bold text-primary hover:underline" target="_blank">
            Privacy Policy
          </Link>
          .
        </span>
      </label>
      <TurnstileCaptcha
        siteKey={turnstileSiteKey}
        action="register"
        resetSignal={state}
        onReadyChange={setCaptchaReady}
      />
      <SubmitButton
        className="btn-primary btn-block rounded-xl font-bold"
        pendingText="Creating account…"
        disabled={captchaRequired && !captchaReady}
      >
        Create account
      </SubmitButton>
      <p className="text-center text-sm text-base-content/60">
        Already have an account?{" "}
        <Link href={`/login${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({ turnstileSiteKey = null }: Pick<AuthFormProps, "turnstileSiteKey">) {
  const [state, formAction] = useActionState(forgotPasswordAction, initialState);
  const [captchaReady, setCaptchaReady] = useState(false);
  const captchaRequired = Boolean(turnstileSiteKey);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}
      {state.ok && state.message && (
        <div className="alert alert-success rounded-2xl text-sm" role="status">
          <span>{state.message}</span>
        </div>
      )}
      <label className="form-control block">
        <span className="mb-2 block text-sm font-bold">Email address</span>
        <span className="input input-bordered flex w-full items-center gap-2 rounded-xl">
          <AtSign className="h-4 w-4 shrink-0 opacity-45" aria-hidden="true" />
          <input
            type="email"
            name="email"
            required
            placeholder="you@example.com"
            autoComplete="email"
            className="grow bg-transparent text-sm outline-none"
          />
        </span>
      </label>
      <TurnstileCaptcha
        siteKey={turnstileSiteKey}
        action="forgot_password"
        resetSignal={state}
        onReadyChange={setCaptchaReady}
      />
      <SubmitButton
        className="btn-primary btn-block rounded-xl font-bold"
        pendingText="Sending reset link…"
        disabled={captchaRequired && !captchaReady}
      >
        Send password reset link
      </SubmitButton>
      <p className="text-center text-sm text-base-content/60">
        Remembered it?{" "}
        <Link href="/login" className="font-bold text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="alert alert-error rounded-2xl text-sm" role="alert">
          <span>{state.error}</span>
        </div>
      )}
      <PasswordField
        name="password"
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters. Use something unique to this site."
      />
      <PasswordField name="confirm" label="Confirm new password" autoComplete="new-password" />
      <SubmitButton className="btn-primary btn-block rounded-xl font-bold" pendingText="Saving password…">
        Save new password
      </SubmitButton>
      <p className="text-center text-sm text-base-content/60">
        <Link href="/forgot-password" className="font-bold text-primary hover:underline">
          Request a new reset link
        </Link>
      </p>
    </form>
  );
}
