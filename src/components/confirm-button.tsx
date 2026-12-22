"use client";

import type { ReactNode } from "react";

export function ConfirmButton({
  message,
  children,
  className,
  title,
  ariaLabel,
}: {
  message: string;
  children: ReactNode;
  className?: string;
  title?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="submit"
      title={title}
      aria-label={ariaLabel}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
