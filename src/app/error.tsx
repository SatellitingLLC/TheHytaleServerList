"use client";

import { useEffect } from "react";
import { ErrorScreen, MaintenanceScreen } from "@/components/maintenance-screen";
import { getErrorDigest, isDatabaseUnavailableError } from "@/lib/error-classification";

type ErrorPageProps = {
  error: unknown;
  /** Clears the boundary and re-renders the segment. */
  reset?: () => void;
  /** Refreshes server data and resets the boundary (Next.js 16.3+). */
  retry?: () => void;
};

export default function ErrorPage({ error, reset, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Prefer retry(): it re-fetches server components, so a recovered database
  // brings the original page straight back.
  const recover = () => {
    if (typeof retry === "function") retry();
    else if (typeof reset === "function") reset();
    else if (typeof window !== "undefined") window.location.reload();
  };

  // Database/network outage → polished maintenance screen. Works in production
  // too because data loaders tag those errors with a stable digest that Next
  // forwards even when the original message is redacted.
  if (isDatabaseUnavailableError(error)) {
    return <MaintenanceScreen onRetry={recover} />;
  }

  // Anything else → friendly, on-theme fallback with no raw stack/message.
  return <ErrorScreen onRetry={recover} digest={getErrorDigest(error)} />;
}
