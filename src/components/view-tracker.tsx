"use client";

import { useEffect } from "react";
import { incrementServerViewAction } from "@/app/actions/servers";

/** Records one view per browser tab/session for a server detail page. */
export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `hsl:viewed:${slug}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Storage may be unavailable in private mode; count the view anyway.
    }
    void incrementServerViewAction(slug).catch(() => undefined);
  }, [slug]);

  return null;
}
