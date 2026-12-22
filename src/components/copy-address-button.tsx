"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { recordServerJoinAction } from "@/app/actions/servers";
import { cn, serverAddress } from "@/lib/utils";

async function copyToClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}

export function CopyAddressField({
  server,
  className,
}: {
  server: { ip: string; port: number | null; slug: string };
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const address = serverAddress(server);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyToClipboard(address);
    if (!ok) return;
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1200);
    // Best-effort analytics counter ("players joined"); never blocks copying.
    void recordServerJoinAction(server.slug).catch(() => undefined);
  }

  return (
    <span
      className={cn("tooltip tooltip-top block w-full max-w-sm", copied && "tooltip-open", className)}
      data-tip={copied ? "Copied!" : undefined}
    >
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy server address ${address}`}
        className={cn(
          "group/ip flex w-full items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition",
          "border-base-content/12 bg-base-200/60 hover:border-primary/45 hover:bg-primary/8",
          copied && "border-primary/55 bg-primary/10",
        )}
      >
        <code className="min-w-0 flex-1 truncate font-mono text-xs font-bold tracking-tight text-base-content/85 sm:text-[0.8rem]">
          {address}
        </code>
        <span
          className={cn(
            "inline-flex shrink-0 items-center transition",
            copied ? "text-primary" : "text-base-content/45 group-hover/ip:text-primary",
          )}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Address copied to clipboard" : ""}
      </span>
    </span>
  );
}
