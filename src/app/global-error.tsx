"use client";

import { useEffect } from "react";
import { Manrope, Roboto_Slab } from "next/font/google";
import "./globals.css";
import { ErrorScreen, MaintenanceScreen } from "@/components/maintenance-screen";
import { getErrorDigest, isDatabaseUnavailableError } from "@/lib/error-classification";

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-roboto-slab",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export default function GlobalError({
  error,
  reset,
  retry,
}: {
  error: unknown;
  reset?: () => void;
  retry?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const recover = () => {
    if (typeof retry === "function") retry();
    else if (typeof reset === "function") reset();
    else if (typeof window !== "undefined") window.location.reload();
  };

  const maintenance = isDatabaseUnavailableError(error);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${robotoSlab.variable} ${manrope.variable}`}
    >
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>
          {`${maintenance ? "Temporarily unavailable" : "Something went wrong"} | The Hytale Server List`}
        </title>
      </head>
      <body className="font-sans">
        <div className="page-aurora" aria-hidden="true" />
        <main id="main-content" className="flex min-h-screen flex-col justify-center">
          {maintenance ? (
            <MaintenanceScreen onRetry={recover} />
          ) : (
            <ErrorScreen onRetry={recover} digest={getErrorDigest(error)} />
          )}
        </main>
      </body>
    </html>
  );
}
