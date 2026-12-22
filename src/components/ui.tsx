import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { cn, flagUrl, getInitials } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/* Breadcrumbs                                                                */
/* -------------------------------------------------------------------------- */

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex flex-wrap items-center gap-1.5 text-xs font-semibold text-base-content/60", className)}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
            {index > 0 && <ChevronRight className="h-3 w-3 opacity-45" aria-hidden="true" />}
            {item.href ? (
              <Link href={item.href} className="transition hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "text-base-content/85" : undefined} aria-current={isLast ? "page" : undefined}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Page hero                                                                  */
/* -------------------------------------------------------------------------- */

export function PageHero({
  eyebrow,
  title,
  description,
  crumbs,
  children,
  aside,
  size = "md",
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  crumbs?: Crumb[];
  children?: ReactNode;
  aside?: ReactNode;
  size?: "sm" | "md";
}) {
  return (
    <section className="hero-shell relative border-b border-base-content/10">
      <div className={cn("section-shell relative", size === "sm" ? "pb-10 pt-7" : "pb-14 pt-8 lg:pb-16 lg:pt-10")}>
        {crumbs && <Breadcrumbs items={crumbs} className="mb-6" />}
        <div className={cn("grid items-end gap-8", aside && "lg:grid-cols-[minmax(0,1fr)_auto]")}>
          <div className="max-w-3xl">
            {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
            <h1
              className={cn(
                "font-display font-extrabold leading-[1.05] tracking-tight",
                size === "sm" ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl lg:text-[3.4rem]",
              )}
            >
              {title}
            </h1>
            {description && (
              <div className="mt-4 max-w-2xl text-[0.97rem] leading-relaxed text-base-content/68 sm:text-base">
                {description}
              </div>
            )}
            {children && <div className="mt-6">{children}</div>}
          </div>
          {aside && <div className="w-full lg:w-auto">{aside}</div>}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Section heading                                                            */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
  align = "left",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-col gap-4 sm:mb-10",
        align === "center" ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && <div className="eyebrow mb-2.5">{eyebrow}</div>}
        <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 text-[0.95rem] leading-relaxed text-base-content/65">{description}</p>}
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="btn btn-outline btn-sm shrink-0 self-start rounded-xl font-bold sm:self-auto"
        >
          {linkLabel} <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Server media                                                               */
/* -------------------------------------------------------------------------- */

const ICON_PALETTES = [
  "from-violet-500 to-indigo-700",
  "from-emerald-500 to-teal-700",
  "from-amber-500 to-orange-700",
  "from-rose-500 to-pink-700",
  "from-sky-500 to-blue-700",
  "from-fuchsia-500 to-purple-700",
  "from-cyan-500 to-sky-700",
  "from-lime-500 to-emerald-700",
];

function paletteFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return ICON_PALETTES[hash % ICON_PALETTES.length];
}

export function ServerIcon({
  server,
  size = 56,
  className,
  rounded = "rounded-2xl",
}: {
  server: { name: string; icon_url: string | null };
  size?: number;
  className?: string;
  rounded?: string;
}) {
  if (server.icon_url) {
    return (
      <img
        src={server.icon_url}
        alt={`${server.name} icon`}
        width={size}
        height={size}
        loading="lazy"
        style={{ width: size, height: size }}
        className={cn("shrink-0 border border-base-content/10 bg-base-200 object-cover shadow-lg", rounded, className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(13, size * 0.34) }}
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br font-display font-extrabold text-white shadow-lg ring-1 ring-white/15",
        paletteFor(server.name),
        rounded,
        className,
      )}
    >
      <span className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle_at_25%_20%,white,transparent_45%),radial-gradient(circle_at_80%_85%,white,transparent_40%)]" />
      <span className="relative drop-shadow">{getInitials(server.name)}</span>
    </span>
  );
}

export function ServerBanner({
  server,
  className,
  imgClassName,
  priority = false,
  compact = false,
}: {
  server: { name: string; banner_url: string | null; icon_url?: string | null };
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** Use the tighter fallback layout for short strips such as list-card banners. */
  compact?: boolean;
}) {
  if (server.banner_url) {
    return (
      <div className={cn("relative overflow-hidden bg-base-300", className)}>
        <img
          src={server.banner_url}
          alt={`${server.name} banner`}
          loading={priority ? "eager" : "lazy"}
          className={cn("h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]", imgClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn("banner-fallback flex items-center justify-center", className)}
      role="img"
      aria-label={`${server.name} banner`}
    >
      {compact ? (
        <div className="relative z-10 flex max-w-full items-center gap-2 px-3 text-white">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/25 bg-white/10 font-display text-xs font-extrabold backdrop-blur">
            {getInitials(server.name)}
          </span>
          <span className="min-w-0 truncate font-display text-sm font-extrabold tracking-tight drop-shadow-md">
            {server.name}
          </span>
        </div>
      ) : (
        <div className="relative z-10 flex items-center gap-3 px-5 text-white">
          <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/25 bg-white/10 font-display text-lg font-extrabold backdrop-blur">
            {getInitials(server.name)}
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight drop-shadow-md sm:text-2xl">
            {server.name}
          </span>
        </div>
      )}
    </div>
  );
}

export function Flag({ code, name, className }: { code: string; name?: string; className?: string }) {
  return (
    <img
      src={flagUrl(code)}
      alt={name ? `${name} flag` : ""}
      width={20}
      height={15}
      loading="lazy"
      className={cn("inline-block h-3.5 w-5 shrink-0 rounded-[3px] object-cover shadow-sm ring-1 ring-black/10", className)}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Rating                                                                     */
/* -------------------------------------------------------------------------- */

export function RatingStars({ value, className, size = 14 }: { value: number; className?: string; size?: number }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span
      role="img"
      className={cn("inline-flex items-center gap-0.5 text-[var(--brand-gold)]", className)}
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.max(0, Math.min(1, rounded - index));
        return (
          <span key={index} className="relative inline-block" style={{ width: size, height: size }}>
            <Star className="absolute inset-0 text-current opacity-25" style={{ width: size, height: size }} aria-hidden="true" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="text-current" style={{ width: size, height: size }} fill="currentColor" aria-hidden="true" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Misc                                                                       */
/* -------------------------------------------------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("surface-soft flex flex-col items-center rounded-3xl px-6 py-14 text-center", className)}>
      {icon && <div className="icon-tile mb-4 h-12 w-12 rounded-2xl">{icon}</div>}
      <h3 className="font-display text-2xl font-bold">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-base-content/65">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status, glass = false, className }: { status: string; glass?: boolean; className?: string }) {
  const online = status === "online";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide",
        glass
          ? online
            ? "border-emerald-300/30 bg-[#071326]/70 text-emerald-300 backdrop-blur"
            : "border-white/15 bg-[#071326]/70 text-white/65 backdrop-blur"
          : online
            ? "border-success/25 bg-success/12 text-success"
            : "border-base-content/10 bg-base-content/5 text-base-content/65",
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", online ? "live-dot" : "bg-current opacity-60")} />
      {online ? "Online" : "Offline"}
    </span>
  );
}

export function KeyValue({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 py-2.5 text-sm", className)}>
      <dt className="shrink-0 text-base-content/65">{label}</dt>
      <dd className="min-w-0 text-right font-semibold">{children}</dd>
    </div>
  );
}
