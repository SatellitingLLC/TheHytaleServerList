import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden="true"
      fill="none"
    >
      <rect x="1" y="1" width="62" height="62" rx="17" fill="var(--logo-bg, #0d1d44)" />
      <rect
        x="1.75"
        y="1.75"
        width="60.5"
        height="60.5"
        rx="16.25"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      <circle cx="32" cy="32" r="21" stroke="var(--brand-teal, #57e2cd)" strokeOpacity="0.55" strokeWidth="2" />
      <circle
        cx="32"
        cy="32"
        r="16"
        stroke="var(--brand-gold, #f6c667)"
        strokeWidth="1.5"
        strokeDasharray="2.5 4.5"
        strokeOpacity="0.85"
      />
      <path
        d="M32 14.5L37.4 26.6L49.5 32L37.4 37.4L32 49.5L26.6 37.4L14.5 32L26.6 26.6L32 14.5Z"
        fill="var(--brand-gold, #f6c667)"
      />
      <path d="M32 14.5L32 49.5L26.6 37.4L14.5 32L26.6 26.6L32 14.5Z" fill="#fff3d0" fillOpacity="0.5" />
      <path
        d="M32 24.5L39.5 32L32 39.5L24.5 32L32 24.5Z"
        fill="#0d1d44"
        stroke="var(--brand-teal, #57e2cd)"
        strokeWidth="2"
      />
      <circle cx="32" cy="32" r="2.6" fill="var(--brand-teal, #57e2cd)" />
    </svg>
  );
}

export function BrandLogo({
  className,
  compact = false,
  onClick,
  nameClassName,
}: {
  className?: string;
  compact?: boolean;
  onClick?: () => void;
  nameClassName?: string;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn("group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-offset-4", className)}
      aria-label="The Hytale Server List — home"
    >
      <LogoMark
        size={compact ? 36 : 42}
        className="text-base-content transition-transform duration-500 group-hover:rotate-45"
      />
      <span className="flex flex-col leading-none">
        {!compact && (
          <span
            className={cn(
              "text-[0.6rem] font-extrabold uppercase tracking-[0.24em] text-base-content/55",
              nameClassName,
            )}
          >
            The Hytale
          </span>
        )}
        <span
          className={cn(
            "font-display font-extrabold tracking-tight text-base-content",
            compact ? "text-[1.05rem]" : "text-[1.2rem]",
            nameClassName,
          )}
        >
          Server List
        </span>
      </span>
    </Link>
  );
}
