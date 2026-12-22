"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Compass,
  DatabaseZap,
  Home,
  LifeBuoy,
  Mail,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import { SITE_EMAIL, SYSTEM_THEME_MAP, THEME_STORAGE_KEY } from "@/lib/constants";

/**
 * Error responses are rendered from a minimal shell where the root layout's
 * theme bootstrap script never executes, so re-apply the saved/system DaisyUI
 * theme on mount. Keeps the maintenance/error screens on the visitor's theme
 * (light, Night, CMYK, ...) instead of falling back to the default theme.
 */
function useEnsureTheme() {
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)").matches
        ? SYSTEM_THEME_MAP.dark
        : SYSTEM_THEME_MAP.light;
      const theme = stored && stored !== "system" ? stored : systemTheme;
      if (document.documentElement.getAttribute("data-theme") !== theme) {
        document.documentElement.setAttribute("data-theme", theme);
      }
    } catch {
      // localStorage/matchMedia unavailable — keep the default theme.
    }
  }, []);
}

type ScreenActions = {
  /** Re-run the failed render/request (Next's error boundary retry/reset). Defaults to reloading the page. */
  onRetry?: () => void;
  /** Secondary "Reload page" action. Defaults to a full page reload. */
  onReload?: () => void;
};

function defaultReload() {
  if (typeof window !== "undefined") window.location.reload();
}

function SupportLinks() {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-base-content/55">
      <Link
        href="/help"
        className="inline-flex items-center gap-1.5 font-bold text-base-content/70 transition hover:text-primary"
      >
        <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" /> Visit the help centre{" "}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
      <span className="inline-flex items-center gap-1.5">
        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
        <a
          href={`mailto:${SITE_EMAIL}`}
          className="font-semibold text-base-content/65 transition hover:text-primary"
        >
          {SITE_EMAIL}
        </a>
      </span>
    </div>
  );
}

const MAINTENANCE_STATUS = [
  {
    icon: DatabaseZap,
    label: "Server directory",
    value: "Reconnecting",
    pulse: true,
    tone: "text-[var(--brand-gold)] border-[var(--brand-gold)]/30 bg-[var(--brand-gold)]/12",
  },
  {
    icon: ShieldCheck,
    label: "Votes & listings",
    value: "Safe & saved",
    pulse: false,
    tone: "text-teal border-[var(--brand-teal)]/30 bg-[var(--brand-teal)]/12",
  },
  {
    icon: Clock3,
    label: "What to do",
    value: "Check back shortly",
    pulse: false,
    tone: "text-primary border-primary/25 bg-primary/12",
  },
] as const;

/**
 * Friendly maintenance screen shown when the database / network is unreachable.
 * Fits inside the site layout (header + footer stay visible) and adapts to every
 * DaisyUI theme (light, Night, CMYK, ...).
 */
export function MaintenanceScreen({ onRetry, onReload }: ScreenActions = {}) {
  useEnsureTheme();
  const retry = onRetry ?? defaultReload;
  const reload = onReload ?? defaultReload;

  return (
    <section className="hero-shell relative border-b border-base-content/10" aria-labelledby="maintenance-title">
      <div className="section-shell relative flex min-h-[64vh] flex-col items-center justify-center py-16 text-center sm:py-20">
        <div className="relative mb-7 grid h-40 w-40 place-items-center sm:h-44 sm:w-44" aria-hidden="true">
          <span className="portal-ring portal-ring-outer" />
          <span className="portal-ring portal-ring-mid" />
          <span className="portal-glow" />
          <span className="grid h-20 w-20 place-items-center rounded-[1.75rem] border border-base-content/10 bg-base-100/85 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] backdrop-blur sm:h-24 sm:w-24">
            <LogoMark size={68} className="drop-shadow-lg" />
          </span>
          <span className="absolute -bottom-1 right-0 inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-gold)]/40 bg-base-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/75 shadow-lg sm:right-1">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand-gold)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand-gold)]" />
            </span>
            Reconnecting
          </span>
        </div>

        <p className="eyebrow mb-2.5">Temporarily unavailable</p>
        <h1
          id="maintenance-title"
          className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl"
        >
          We&apos;ll be <span className="text-gradient">right back.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-base-content/65 sm:text-base">
          Our server directory is having trouble connecting to its database right now. Nothing is lost —
          the worlds, votes and reviews are safe. Please give us a moment and try again.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={retry}
            className="btn btn-primary rounded-xl gap-2 font-bold shadow-[0_10px_24px_-12px_var(--color-primary)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
          </button>
          <button type="button" onClick={reload} className="btn btn-outline rounded-xl gap-2 font-bold">
            <RotateCw className="h-4 w-4" aria-hidden="true" /> Reload page
          </button>
        </div>

        <ul className="surface-soft mt-9 grid w-full max-w-2xl grid-cols-1 gap-px overflow-hidden rounded-2xl p-0 text-left sm:grid-cols-3">
          {MAINTENANCE_STATUS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label} className="flex items-center gap-3 bg-base-100/55 px-4 py-3.5">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${item.tone}`}
                  aria-hidden="true"
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/50">
                    {item.label}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-base-content/90">
                    {item.value}
                    {item.pulse && (
                      <span className="relative flex h-2 w-2" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand-gold)] opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand-gold)]" />
                      </span>
                    )}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>

        <SupportLinks />
      </div>
    </section>
  );
}

/**
 * Friendly on-theme fallback for unexpected (non-database) errors. Never shows
 * raw stack traces or technical messages; an opaque digest can be shown as a
 * support reference.
 */
export function ErrorScreen({
  onRetry,
  digest,
}: ScreenActions & { digest?: string }) {
  useEnsureTheme();
  const retry = onRetry ?? defaultReload;

  return (
    <section className="hero-shell relative border-b border-base-content/10" aria-labelledby="error-title">
      <div className="section-shell relative flex min-h-[64vh] flex-col items-center justify-center py-16 text-center sm:py-20">
        <div className="relative mb-7 grid h-32 w-32 place-items-center sm:h-36 sm:w-36" aria-hidden="true">
          <span className="absolute inset-0 rounded-full border border-dashed border-primary/35" />
          <span className="absolute inset-4 rounded-full border border-[var(--brand-gold)]/30" />
          <span className="absolute inset-4 rounded-full bg-error/10 blur-xl" />
          <span className="relative grid h-16 w-16 place-items-center rounded-2xl border border-error/25 bg-base-100/85 text-error shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur">
            <TriangleAlert className="h-7 w-7" />
          </span>
        </div>

        <p className="eyebrow mb-2.5">Something went sideways</p>
        <h1
          id="error-title"
          className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl"
        >
          That page didn&apos;t load <span className="text-gradient">as planned.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-base-content/65 sm:text-base">
          Something unexpected interrupted this page. It may be temporary — try again, or head back to
          the directory and pick up where you left off. If it keeps happening, let us know with the
          reference below.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={retry}
            className="btn btn-primary rounded-xl gap-2 font-bold shadow-[0_10px_24px_-12px_var(--color-primary)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
          </button>
          <Link href="/" className="btn btn-outline rounded-xl gap-2 font-bold">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
          <Link href="/servers" className="btn btn-ghost rounded-xl gap-2 font-bold">
            <Compass className="h-4 w-4" aria-hidden="true" /> Browse servers
          </Link>
        </div>

        {digest && (
          <p className="mt-6 rounded-full border border-base-content/10 bg-base-200/60 px-3 py-1 font-mono text-[11px] text-base-content/45">
            Error reference: {digest}
          </p>
        )}

        <SupportLinks />
      </div>
    </section>
  );
}
