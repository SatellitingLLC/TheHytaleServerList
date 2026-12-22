import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Home, LifeBuoy, Search } from "lucide-react";
import { LogoMark } from "@/components/logo";

export const metadata: Metadata = {
  title: "Page not found",
  description:
    "The page you were looking for could not be found. Search the Hytale server directory or head back to familiar ground.",
};

export default function NotFound() {
  return (
    <section className="hero-shell relative border-b border-base-content/10" aria-labelledby="not-found-title">
      <div className="section-shell relative flex min-h-[64vh] flex-col items-center justify-center py-16 text-center sm:py-20">
        <div className="relative mb-7 grid h-40 w-40 place-items-center sm:h-44 sm:w-44" aria-hidden="true">
          <span className="portal-ring portal-ring-outer" />
          <span className="portal-ring portal-ring-mid" />
          <span className="portal-glow" />
          <span className="grid h-20 w-20 place-items-center rounded-[1.75rem] border border-base-content/10 bg-base-100/85 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] backdrop-blur sm:h-24 sm:w-24">
            <LogoMark size={68} className="drop-shadow-lg" />
          </span>
          <span className="absolute -bottom-1 right-0 rounded-full border border-base-content/15 bg-base-100 px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/70 shadow-lg sm:right-1">
            404 · Not found
          </span>
        </div>

        <p className="eyebrow mb-2.5">Lost in the portal</p>
        <h1
          id="not-found-title"
          className="max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl"
        >
          This world doesn&apos;t exist <span className="text-gradient">— yet.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-base-content/65 sm:text-base">
          The page you&apos;re looking for may have been moved, unpublished or never existed in Orbis.
          Search the directory below or head back to familiar ground.
        </p>

        <form
          action="/servers"
          method="get"
          role="search"
          className="mt-7 flex w-full max-w-md items-center gap-2"
        >
          <label htmlFor="not-found-search" className="sr-only">
            Search Hytale servers
          </label>
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/45"
              aria-hidden="true"
            />
            <input
              id="not-found-search"
              name="q"
              type="search"
              placeholder="Search servers, tags…"
              className="input input-bordered h-11 w-full rounded-xl pl-10 text-sm"
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary h-11 shrink-0 rounded-xl gap-2 px-4 font-bold shadow-[0_10px_24px_-12px_var(--color-primary)]"
          >
            <Search className="hidden h-4 w-4 sm:block" aria-hidden="true" /> Search
          </button>
        </form>

        <div className="mt-3.5 flex flex-wrap justify-center gap-2">
          <Link href="/" className="btn btn-outline btn-sm rounded-xl gap-2 font-bold">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
          <Link href="/servers" className="btn btn-outline btn-sm rounded-xl gap-2 font-bold">
            <Compass className="h-4 w-4" aria-hidden="true" /> Browse servers
          </Link>
          <Link href="/help" className="btn btn-ghost btn-sm rounded-xl gap-2 font-bold">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" /> Help centre
          </Link>
        </div>

        <Link
          href="/gamemode"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-base-content/55 transition hover:text-primary"
        >
          Not sure where to start? Explore gamemodes <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
