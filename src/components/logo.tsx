import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <Image
      src="/logo.png"
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      loading="eager"
      className={cn("shrink-0 object-contain", className)}
    />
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
        {compact ? (
          <>
            <span
              className={cn(
                "font-display font-extrabold tracking-tight text-base-content text-[1.05rem]",
                nameClassName,
              )}
            >
              The Hytale
            </span>
            <span
              className={cn(
                "font-display font-extrabold tracking-tight text-base-content text-[1.05rem]",
                nameClassName,
              )}
            >
              Server List
            </span>
          </>
        ) : (
          <>
            <span
              className={cn(
                "text-[0.6rem] font-extrabold uppercase tracking-[0.24em] text-base-content/55",
                nameClassName,
              )}
            >
              The Hytale
            </span>
            <span
              className={cn(
                "font-display font-extrabold tracking-tight text-base-content text-[1.2rem]",
                nameClassName,
              )}
            >
              Server List
            </span>
          </>
        )}
      </span>
    </Link>
  );
}
