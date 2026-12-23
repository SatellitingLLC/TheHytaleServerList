"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { BrandLogo } from "@/components/logo";
import { TagIcon } from "@/components/tag-icon";
import { GAMEMODES } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";

const SERVER_LINKS = [
  { href: "/servers", label: "Top Voted Servers", hint: "Ranked by monthly votes" },
  { href: "/servers?sort=players", label: "Most Played", hint: "Sorted by players online" },
  { href: "/servers?sort=newest", label: "Newest Servers", hint: "Most recently listed" },
  { href: "/servers?sort=updated", label: "Recently Updated", hint: "Latest listing changes" },
  { href: "/servers/random", label: "Random Server", hint: "Open a random listing" },
  { href: "/servers", label: "Search & Filter Servers", hint: "Filter by tag, country, version" },
  { href: "/countries", label: "Browse by Country", hint: "Find a server near you" },
  { href: "/versions", label: "Browse by Version", hint: "Match your game client" },
  { href: "/tags", label: "Browse by Tag", hint: "Every playstyle and feature" },
];

const COMMUNITY_LINKS = [
  { href: "/blog", label: "Blog & News", hint: "Patch notes and guides" },
  { href: "/media", label: "Media Kit", hint: "Banners, icons and wallpapers" },
  { href: "/stats", label: "Network Statistics", hint: "Directory totals and leaderboards" },
  { href: "/partners", label: "Partners", hint: "Hosting, creator and tool partners" },
  { href: "/about", label: "About Us", hint: "How the list works" },
];

const RESOURCE_LINKS = [
  { href: "/help", label: "Help & FAQ", hint: "Answers to common questions" },
  { href: "/help/api", label: "API Documentation", hint: "Optional pull/claim reward API" },
  { href: "/votifier-setup", label: "Votifier Setup", hint: "Reward players for voting" },
  { href: "/hosting", label: "Server Hosting", hint: "Guide to running a server" },
  { href: "/hytale", label: "About Hytale", hint: "What is Hytale?" },
];

function closeDetails(event: MouseEvent<HTMLElement>) {
  const details = event.currentTarget.closest("details");
  if (details) details.open = false;
}

function getOpenHeaderDetails(root: HTMLElement | null) {
  return root ? Array.from(root.querySelectorAll<HTMLDetailsElement>("details[open]")) : [];
}

function closeHeaderDetailsOutside(root: HTMLElement | null, target: Node) {
  for (const details of getOpenHeaderDetails(root)) {
    if (!details.contains(target)) details.open = false;
  }
}

function AccountAvatar({
  name,
  avatarUrl,
  className,
}: {
  name: string;
  avatarUrl?: string | null;
  className?: string;
}) {
  if (avatarUrl) {
    return <img src={avatarUrl} alt="" className={cn("shrink-0 rounded-full object-cover", className)} />;
  }
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary font-extrabold text-primary-content",
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}

export type HeaderLatestPost = {
  excerpt: string;
  href: string;
};

export function SiteHeader({ latestPost = null }: { latestPost?: HeaderLatestPost | null }) {
  const pathname = usePathname();
  const { session, signOut } = useAuth();
  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);
  const displayName = session?.profile?.display_name || session?.profile?.username || session?.user.email || "Account";
  const avatarUrl = session?.profile?.avatar_url ?? null;
  const announcement = latestPost?.excerpt.trim() ? latestPost : null;

  // Close any open dropdown when pressing outside it. Clicks inside a dropdown
  // (including its summary) are left to native <details> toggling / link clicks.
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target;
      if (!(target instanceof Node)) return;

      closeHeaderDetailsOutside(headerRef.current, target);

      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        !mobileToggleRef.current?.contains(target)
      ) {
        setMobileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  // Opening one dropdown (by click or keyboard) closes every other open dropdown.
  useEffect(() => {
    function handleToggle(event: Event) {
      const target = event.target;
      if (!(target instanceof HTMLDetailsElement) || !target.open) return;
      if (!headerRef.current?.contains(target)) return;
      closeHeaderDetailsOutside(headerRef.current, target);
    }

    document.addEventListener("toggle", handleToggle, true);
    return () => document.removeEventListener("toggle", handleToggle, true);
  }, []);

  // Escape closes an open dropdown or the mobile menu and restores focus to its trigger.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      const openDetails = getOpenHeaderDetails(headerRef.current);
      if (openDetails.length > 0) {
        const active = document.activeElement;
        const owner =
          active instanceof Node
            ? (openDetails.find((details) => details.contains(active)) ?? openDetails[0])
            : openDetails[0];

        for (const details of openDetails) details.open = false;
        owner.querySelector<HTMLElement>(":scope > summary")?.focus();
        event.preventDefault();
        return;
      }

      if (mobileOpen) {
        setMobileOpen(false);
        mobileToggleRef.current?.focus();
        event.preventDefault();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <header ref={headerRef} className="sticky top-0 z-50">
      {announcement && (
        <div className="announce-bar">
          <div className="section-shell flex h-9 items-center justify-between gap-4 text-[11px] font-semibold sm:text-xs">
            <p className="flex min-w-0 items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--brand-gold-soft)]" aria-hidden="true" />
              <Link
                href={announcement.href}
                className="min-w-0 truncate underline-offset-4 transition hover:underline"
              >
                {announcement.excerpt}
              </Link>
            </p>
            <Link
              href={announcement.href}
              className="hidden shrink-0 items-center gap-1 whitespace-nowrap font-bold underline-offset-4 transition hover:underline sm:inline-flex"
            >
              Read the article <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      <div className="glass-nav">
        <div className="section-shell flex h-[4.25rem] items-center justify-between gap-3">
          <BrandLogo compact onClick={closeMobile} nameClassName="font-nav-brand" />

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-2.5 lg:flex xl:gap-3" aria-label="Main navigation">
            <details className="dropdown">
              <summary
                className={cn(
                  "btn btn-ghost btn-sm list-none gap-1 rounded-xl px-3 font-bold [&::-webkit-details-marker]:hidden",
                  pathname.startsWith("/servers") || pathname.startsWith("/country") || pathname.startsWith("/version") || pathname.startsWith("/tag")
                    ? "bg-base-content/8 text-base-content"
                    : "text-base-content/75",
                )}
              >
                Servers <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </summary>
              <div className="dropdown-content z-50 mt-2 w-[34rem] rounded-2xl border border-base-content/10 bg-base-100 p-2 shadow-2xl">
                <div className="grid grid-cols-2 gap-0.5">
                  {SERVER_LINKS.map((item) => (
                    <Link
                      key={`${item.label}-${item.href}`}
                      href={item.href}
                      onClick={closeDetails}
                      className="rounded-xl px-3 py-2.5 transition-colors hover:bg-base-content/6"
                    >
                      <span className="block text-sm font-bold">{item.label}</span>
                      <span className="block text-[11px] text-base-content/65">{item.hint}</span>
                    </Link>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-primary/10 px-3 py-2.5">
                  <span className="text-xs font-semibold text-base-content/75">
                    Filter listings by gamemode, version or country.
                  </span>
                  <Link href="/servers" onClick={closeDetails} className="btn btn-primary btn-xs rounded-lg">
                    Find a server
                  </Link>
                </div>
              </div>
            </details>

            <details className="dropdown">
              <summary
                className={cn(
                  "btn btn-ghost btn-sm list-none gap-1 rounded-xl px-3 font-bold [&::-webkit-details-marker]:hidden",
                  pathname.startsWith("/gamemode") ? "bg-base-content/8 text-base-content" : "text-base-content/75",
                )}
              >
                Gamemodes <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </summary>
              <div className="dropdown-content z-50 mt-2 w-[30rem] rounded-2xl border border-base-content/10 bg-base-100 p-2 shadow-2xl">
                <div className="grid grid-cols-2 gap-0.5">
                  {GAMEMODES.map((mode) => (
                    <Link
                      key={mode.slug}
                      href={`/servers?tags=${mode.slug}`}
                      onClick={closeDetails}
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors hover:bg-base-content/6"
                    >
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary">
                        <TagIcon name={mode.icon} className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-sm font-semibold">{mode.name}</span>
                    </Link>
                  ))}
                </div>
                <Link
                  href="/gamemode"
                  onClick={closeDetails}
                  className="mt-2 flex items-center justify-center rounded-xl border border-base-content/10 px-3 py-2 text-xs font-bold hover:bg-base-content/5"
                >
                  Explore all gamemodes →
                </Link>
              </div>
            </details>

            <details className="dropdown">
              <summary
                className={cn(
                  "btn btn-ghost btn-sm list-none gap-1 rounded-xl px-3 font-bold [&::-webkit-details-marker]:hidden",
                  ["/blog", "/media", "/stats", "/about", "/partners"].some((p) => pathname.startsWith(p))
                    ? "bg-base-content/8 text-base-content"
                    : "text-base-content/75",
                )}
              >
                Community <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </summary>
              <div className="dropdown-content z-50 mt-2 w-72 rounded-2xl border border-base-content/10 bg-base-100 p-2 shadow-2xl">
                {COMMUNITY_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDetails}
                    className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-base-content/6"
                  >
                    <span className="block text-sm font-bold">{item.label}</span>
                    <span className="block text-[11px] text-base-content/65">{item.hint}</span>
                  </Link>
                ))}
              </div>
            </details>

            <details className="dropdown dropdown-end">
              <summary
                className={cn(
                  "btn btn-ghost btn-sm list-none gap-1 rounded-xl px-3 font-bold [&::-webkit-details-marker]:hidden",
                  ["/help", "/votifier-setup", "/hosting", "/hytale"].some((p) => pathname.startsWith(p))
                    ? "bg-base-content/8 text-base-content"
                    : "text-base-content/75",
                )}
              >
                Resources <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </summary>
              <div className="dropdown-content z-50 mt-2 w-72 rounded-2xl border border-base-content/10 bg-base-100 p-2 shadow-2xl">
                {RESOURCE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeDetails}
                    className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-base-content/6"
                  >
                    <span className="block text-sm font-bold">{item.label}</span>
                    <span className="block text-[11px] text-base-content/65">{item.hint}</span>
                  </Link>
                ))}
              </div>
            </details>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/servers"
              className="btn btn-ghost btn-sm btn-circle"
              aria-label="Search servers"
              title="Search servers"
            >
              <Search className="h-4.5 w-4.5" aria-hidden="true" />
            </Link>

            {session ? (
              <details className="dropdown dropdown-end hidden sm:block">
                <summary
                  className="btn btn-ghost btn-sm list-none gap-2 rounded-xl px-2 [&::-webkit-details-marker]:hidden"
                  aria-label="Account menu"
                >
                  <AccountAvatar name={displayName} avatarUrl={avatarUrl} className="h-8 w-8 text-xs" />
                  <span className="hidden max-w-[7rem] truncate text-xs font-bold xl:inline">{displayName}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                </summary>
                <div className="dropdown-content z-50 mt-2 w-64 rounded-2xl border border-base-content/10 bg-base-100 p-2 shadow-2xl">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-bold">{displayName}</p>
                    <p className="truncate text-[11px] text-base-content/65">{session.user.email}</p>
                    {session.isAdmin && (
                      <span className="badge badge-primary badge-sm mt-1.5 gap-1 font-bold">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Administrator
                      </span>
                    )}
                  </div>
                  <div className="my-1 h-px bg-base-content/10" />
                  <Link href="/account" onClick={closeDetails} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-base-content/6">
                    <UserRound className="h-4 w-4 opacity-70" aria-hidden="true" /> My account
                  </Link>
                  {session.isAdmin && (
                    <>
                      <Link href="/admin" onClick={closeDetails} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-base-content/6">
                        <LayoutDashboard className="h-4 w-4 opacity-70" aria-hidden="true" /> Admin dashboard
                      </Link>
                      <Link href="/admin/servers/new" onClick={closeDetails} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-base-content/6">
                        <PlusCircle className="h-4 w-4 opacity-70" aria-hidden="true" /> Add a server
                      </Link>
                    </>
                  )}
                  <div className="my-1 h-px bg-base-content/10" />
                  <button
                    type="button"
                    onClick={(event) => {
                      closeDetails(event);
                      void signOut();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-error hover:bg-error/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </button>
                </div>
              </details>
            ) : (
              <Link href="/login" className="btn btn-ghost btn-sm hidden rounded-xl font-bold sm:inline-flex">
                <LogIn className="h-4 w-4" aria-hidden="true" /> Sign in
              </Link>
            )}

            <Link href="/manage/servers/add" className="btn btn-primary btn-sm hidden rounded-xl font-bold shadow-[0_10px_24px_-12px_var(--color-primary)] md:inline-flex">
              <PlusCircle className="h-4 w-4" aria-hidden="true" /> Add your server
            </Link>

            <button
              ref={mobileToggleRef}
              type="button"
              className="btn btn-ghost btn-sm btn-square lg:hidden"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          className={cn(
            "thin-scroll absolute inset-x-0 top-full overflow-y-auto border-b border-base-content/10 bg-base-100/98 shadow-2xl backdrop-blur-xl lg:hidden",
            announcement ? "max-h-[calc(100vh-6.5rem)]" : "max-h-[calc(100vh-4.25rem)]",
          )}
        >
          <div className="section-shell space-y-5 py-5">
            <Link
              href="/servers"
              onClick={closeMobile}
              className="input input-bordered flex w-full items-center gap-2 rounded-xl"
            >
              <Search className="h-4 w-4 opacity-55" aria-hidden="true" />
              <span className="text-sm text-base-content/65">Search servers, tags, countries…</span>
            </Link>

            <div className="grid grid-cols-2 gap-2">
              <Link href="/servers" onClick={closeMobile} className="btn btn-primary rounded-xl">
                Browse servers
              </Link>
              <Link href="/manage/servers/add" onClick={closeMobile} className="btn btn-outline rounded-xl">
                Add your server
              </Link>
            </div>

            <div>
              <p className="eyebrow mb-2">Servers</p>
              <div className="grid grid-cols-2 gap-1">
                {SERVER_LINKS.map((item) => (
                  <Link
                    key={`${item.label}-${item.href}`}
                    href={item.href}
                    onClick={closeMobile}
                    className="rounded-xl px-3 py-2 text-sm font-semibold hover:bg-base-content/6"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="eyebrow mb-2">Gamemodes</p>
              <div className="flex flex-wrap gap-1.5">
                {GAMEMODES.map((mode) => (
                  <Link
                    key={mode.slug}
                    href={`/servers?tags=${mode.slug}`}
                    onClick={closeMobile}
                    className="chip"
                  >
                    {mode.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <p className="eyebrow mb-2">Community</p>
                <div className="space-y-1">
                  {COMMUNITY_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      className="block rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-base-content/6"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <p className="eyebrow mb-2">Resources</p>
                <div className="space-y-1">
                  {RESOURCE_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      className="block rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-base-content/6"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="divider-glow" />

            {session ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 rounded-2xl bg-base-content/5 p-3">
                  <AccountAvatar name={displayName} avatarUrl={avatarUrl} className="h-10 w-10 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{displayName}</p>
                    <p className="truncate text-xs text-base-content/65">{session.user.email}</p>
                  </div>
                  {session.isAdmin && <span className="badge badge-primary badge-sm font-bold">Admin</span>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/account" onClick={closeMobile} className="btn btn-outline btn-sm rounded-xl">
                    My account
                  </Link>
                  {session.isAdmin ? (
                    <Link href="/admin" onClick={closeMobile} className="btn btn-outline btn-sm rounded-xl">
                      Admin dashboard
                    </Link>
                  ) : (
                    <Link href="/servers/random" onClick={closeMobile} className="btn btn-outline btn-sm rounded-xl">
                      Surprise me
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeMobile();
                    void signOut();
                  }}
                  className="btn btn-ghost btn-sm w-full rounded-xl text-error"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={closeMobile} className="btn btn-outline rounded-xl">
                  Sign in
                </Link>
                <Link href="/register" onClick={closeMobile} className="btn btn-primary rounded-xl">
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
