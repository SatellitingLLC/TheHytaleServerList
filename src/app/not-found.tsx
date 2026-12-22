import Link from "next/link";
import { ArrowRight, Compass, Home, LifeBuoy, Search } from "lucide-react";
import { LogoMark } from "@/components/logo";

export default function NotFound() {
  return (
    <section className="hero-shell border-b border-base-content/10">
      <div className="section-shell flex min-h-[62vh] flex-col items-center justify-center py-16 text-center">
        <div className="relative mb-6 grid h-36 w-36 place-items-center">
          <span className="absolute inset-0 rounded-full border border-dashed border-primary/40" aria-hidden="true" />
          <span className="absolute inset-4 rounded-full border border-[var(--brand-gold)]/35" aria-hidden="true" />
          <LogoMark size={92} className="relative" />
        </div>
        <p className="eyebrow mb-2">404 · Lost in the portal</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          This world doesn&apos;t exist <span className="text-gradient">— yet.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-base-content/65 sm:text-base">
          The page you are looking for may have been moved, unpublished or never existed in Orbis. Try
          searching the directory or head back to familiar ground.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Link href="/" className="btn btn-primary rounded-xl gap-2 font-bold">
            <Home className="h-4 w-4" aria-hidden="true" /> Back to home
          </Link>
          <Link href="/servers" className="btn btn-outline rounded-xl gap-2 font-bold">
            <Compass className="h-4 w-4" aria-hidden="true" /> Browse servers
          </Link>
          <Link href="/find" className="btn btn-ghost rounded-xl gap-2 font-bold">
            <Search className="h-4 w-4" aria-hidden="true" /> Advanced search
          </Link>
        </div>
        <Link href="/help" className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-base-content/50 transition hover:text-primary">
          <LifeBuoy className="h-3.5 w-3.5" aria-hidden="true" /> Visit the help centre <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
