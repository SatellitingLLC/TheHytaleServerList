"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="hero-shell border-b border-base-content/10">
      <div className="section-shell flex min-h-[62vh] flex-col items-center justify-center py-16 text-center">
        <span className="grid h-16 w-16 place-items-center rounded-3xl bg-error/12 text-error">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </span>
        <p className="eyebrow mb-2 mt-5">Something went wrong</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          The portal flickered.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-base-content/65 sm:text-base">
          We hit an unexpected error while loading this page. It may be temporary — try again. If you are
          the site administrator, check that your Supabase environment variables are set and the database
          is reachable.
        </p>
        {error.digest && (
          <p className="mt-3 rounded-full border border-base-content/10 bg-base-200/60 px-3 py-1 font-mono text-[11px] text-base-content/45">
            Error reference: {error.digest}
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <button type="button" onClick={reset} className="btn btn-primary rounded-xl gap-2 font-bold">
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
          </button>
          <Link href="/" className="btn btn-outline rounded-xl gap-2 font-bold">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
