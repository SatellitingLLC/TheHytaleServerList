import type { ReactNode } from "react";
import { CheckCircle2, Server, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { LogoMark } from "@/components/logo";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="hero-shell border-b border-base-content/10">
      <div className="section-shell grid items-center gap-10 py-10 lg:min-h-[calc(100vh-9.5rem)] lg:grid-cols-[1.02fr_0.98fr] lg:py-14">
        {/* Visual side */}
        <div className="relative hidden lg:block">
          <div className="eyebrow mb-4">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> The Hytale Server List
          </div>
          <p className="max-w-xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight xl:text-5xl">
            Save favourites, write reviews, <span className="text-gradient">list your server.</span>
          </p>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-base-content/65">
            A free account lets you save servers to your favourites, write reviews, add and manage
            your own server listings, and manage your profile. Voting for servers never requires an
            account.
          </p>

          <div className="relative mt-8 max-w-lg">
            <div className="surface relative overflow-hidden rounded-[2rem] p-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-primary/20" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full border border-[var(--brand-gold)]/25" aria-hidden="true" />
              <div className="flex items-center gap-4">
                <LogoMark size={64} />
                <div>
                  <p className="font-display text-xl font-extrabold">Account benefits</p>
                  <p className="mt-0.5 text-xs text-base-content/65">Free to create</p>
                </div>
              </div>
              <ul className="mt-6 space-y-3.5 text-sm">
                {[
                  { icon: CheckCircle2, text: "Save servers to a personal favourites list" },
                  { icon: Sparkles, text: "Write reviews on any listed server" },
                  { icon: Server, text: "Add and manage your own server listings" },
                  { icon: UserRound, text: "Update your username, display name, avatar and bio" },
                  { icon: ShieldCheck, text: "Site administrators moderate listings and manage blog posts and media" },
                ].map((item) => (
                  <li key={item.text} className="flex items-center gap-3">
                    <span className="icon-tile h-9 w-9 shrink-0 rounded-xl">
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-semibold text-base-content/75">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Form side */}
        <div className="mx-auto w-full min-w-0 max-w-lg">
          <div className="surface-strong animate-rise rounded-[2rem] p-5 sm:p-8 lg:p-9">
            <p className="eyebrow mb-2.5">{eyebrow}</p>
            <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-base-content/65">{description}</p>
            <div className="mt-7">{children}</div>
          </div>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-base-content/65">
            Protected by Supabase Auth. We never share your email or password with server owners.
          </p>
        </div>
      </div>
    </section>
  );
}
