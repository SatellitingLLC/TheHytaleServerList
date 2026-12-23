import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Cinzel, Manrope, Roboto_Slab } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemePicker } from "@/components/theme-picker";
import { getLatestPublishedPost } from "@/lib/data";
import { getSiteUrl } from "@/lib/supabase/env";
import { postPath } from "@/lib/utils";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SYSTEM_THEME_MAP,
  THEME_STORAGE_KEY,
} from "@/lib/constants";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-cinzel",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-roboto-slab",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} — Hytale server directory`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Hytale servers",
    "Hytale server list",
    "Hytale server directory",
    "Hytale multiplayer",
    "Hytale MMORPG",
    "Hytale PvP",
    "Hytale Skyblock",
    "vote Hytale servers",
  ],
  authors: [{ name: SITE_NAME }],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [{ url: "/logo.png", width: 1254, height: 1254, alt: SITE_NAME, type: "image/png" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/logo.png"],
  },
  icons: {
    icon: [{ url: "/logo.png", type: "image/png", sizes: "1254x1254" }],
    shortcut: [{ url: "/logo.png", type: "image/png" }],
    apple: [{ url: "/logo.png", type: "image/png", sizes: "1254x1254" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0fb" },
    { media: "(prefers-color-scheme: dark)", color: "#1f1f1f" },
  ],
};

const THEME_STORAGE_KEY_JS = JSON.stringify(THEME_STORAGE_KEY);
const DARK_THEME_JS = JSON.stringify(SYSTEM_THEME_MAP.dark);
const LIGHT_THEME_JS = JSON.stringify(SYSTEM_THEME_MAP.light);

// Runs before first paint so the stored or system theme is applied without a flash.
const THEME_BOOTSTRAP = `(function(){function sys(){return window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?${DARK_THEME_JS}:${LIGHT_THEME_JS};}try{var s=localStorage.getItem(${THEME_STORAGE_KEY_JS});var t=(s&&s!=='system')?s:sys();document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme',sys());}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let latestPost: { excerpt: string; href: string } | null = null;
  try {
    const post = await getLatestPublishedPost();
    const excerpt = post?.excerpt?.trim();
    if (post && excerpt) {
      latestPost = { excerpt, href: postPath(post) };
    }
  } catch (error) {
    console.error(
      "Could not load latest blog post for header announcement:",
      error instanceof Error ? error.message : error,
    );
  }

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${cinzel.variable} ${manrope.variable} ${robotoSlab.variable}`}
    >
      <body className="font-sans">
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <Script id="theme-bootstrap" strategy="beforeInteractive">
          {THEME_BOOTSTRAP}
        </Script>
        <div className="page-aurora" aria-hidden="true" />
        <AuthProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader latestPost={latestPost} />
            <main id="main-content" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
          <ThemePicker />
        </AuthProvider>
      </body>
    </html>
  );
}
