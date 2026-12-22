"use client";

import type { ReactNode } from "react";

export function ConfirmButton({
  message,
  children,
  className,
  title,
}: {
  message: string;
  children: ReactNode;
  className?: string;
  title?: string;
}) {
  return (
    <button
      type="submit"
      title={title}
      className={className}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
