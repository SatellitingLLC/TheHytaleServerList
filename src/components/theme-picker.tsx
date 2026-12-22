"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Check, MonitorCog, Palette, Search, X } from "lucide-react";
import { DAISY_THEMES, SYSTEM_THEME_MAP, THEME_STORAGE_KEY } from "@/lib/constants";
import { cn, titleCase } from "@/lib/utils";

const THEME_LABELS: Record<string, string> = {
  cmyk: "CMYK",
  lofi: "Lo-fi",
  synthwave: "Synthwave",
  caramellatte: "Caramellatte",
};

function themeLabel(theme: string) {
  return THEME_LABELS[theme] ?? titleCase(theme);
}

function isBuiltIn(theme: string | null): theme is (typeof DAISY_THEMES)[number] {
  return Boolean(theme) && (DAISY_THEMES as readonly string[]).includes(theme as string);
}

function readStoredTheme(): string | null {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isBuiltIn(stored) ? stored : null;
  } catch {
    return null;
  }
}

function prefersDark() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getSnapshot() {
  return `${readStoredTheme() ?? "system"}|${prefersDark() ? "dark" : "light"}`;
}

function getServerSnapshot() {
  // Matches the inline bootstrap on a typical dark-preference first paint; React
  // swaps to the real client snapshot immediately after hydration.
  return "system|dark";
}

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY) listener();
  };
  const onMedia = () => listener();
  media.addEventListener("change", onMedia);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onMedia);
    window.removeEventListener("storage", onStorage);
  };
}

function applyTheme(theme: string) {
  document.documentElement.setAttribute("data-theme", theme);
}

export function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // External-store subscription keeps the picker in sync with localStorage and
  // the OS colour-scheme preference without calling setState inside an effect.
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [storedRaw, systemRaw] = snapshot.split("|");
  const storedTheme = storedRaw === "system" ? null : storedRaw;
  const systemMode = storedTheme === null;
  const systemTheme = systemRaw === "dark" ? SYSTEM_THEME_MAP.dark : SYSTEM_THEME_MAP.light;
  const theme = storedTheme ?? systemTheme;

  // Keep the <html data-theme> attribute in sync whenever the active theme
  // changes after mount. The very first paint is already handled by the inline
  // bootstrap script in the root layout, so we skip the initial run to avoid a
  // post-hydration flash for visitors following the system setting.
  const themeSyncReady = useRef(false);
  useEffect(() => {
    if (!themeSyncReady.current) {
      themeSyncReady.current = true;
      return;
    }
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        window.requestAnimationFrame(() => triggerRef.current?.focus());
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DAISY_THEMES;
    return DAISY_THEMES.filter((name) => name.includes(q) || themeLabel(name).toLowerCase().includes(q));
  }, [query]);

  function chooseTheme(next: (typeof DAISY_THEMES)[number]) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the theme still applies for this page view.
    }
    applyTheme(next);
    emitChange();
  }

  function followSystem() {
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    applyTheme(systemTheme);
    emitChange();
  }

  return (
    <div ref={containerRef} className="fixed bottom-5 right-4 z-[80] sm:bottom-6 sm:right-6">
      {open && (
        <div
          id="theme-picker-panel"
          role="dialog"
          aria-label="Choose a theme"
          className="surface-strong animate-rise absolute bottom-[calc(100%+0.75rem)] right-0 flex max-h-[min(34rem,calc(100vh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-base-100"
        >
          <div className="flex items-start justify-between gap-3 border-b border-base-content/10 px-5 pb-4 pt-5">
            <div>
              <p className="eyebrow mb-1">
                <Palette className="h-3.5 w-3.5" /> Appearance
              </p>
              <h2 className="font-display text-xl font-bold">Choose your theme</h2>
              <p className="mt-1 text-xs leading-relaxed text-base-content/60">
                All {DAISY_THEMES.length} built-in DaisyUI themes. System mode uses{" "}
                <span className="font-semibold text-base-content/80">{themeLabel(SYSTEM_THEME_MAP.dark)}</span> in the dark and{" "}
                <span className="font-semibold text-base-content/80">{themeLabel(SYSTEM_THEME_MAP.light)}</span> in the light.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                window.requestAnimationFrame(() => triggerRef.current?.focus());
              }}
              className="btn btn-ghost btn-sm btn-circle -mr-2 -mt-1"
              aria-label="Close theme picker"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-3 px-5 py-4">
            <label className="input input-sm flex items-center gap-2 rounded-xl">
              <Search className="h-4 w-4 opacity-50" aria-hidden="true" />
              <input
                ref={searchRef}
                type="search"
                className="grow text-sm"
                placeholder="Search themes…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search themes"
              />
            </label>

            <button
              type="button"
              onClick={followSystem}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors",
                systemMode
                  ? "border-primary bg-primary/12"
                  : "border-base-content/10 hover:border-primary/40 hover:bg-base-content/5",
              )}
              aria-pressed={systemMode}
            >
              <span className="icon-tile h-9 w-9 rounded-xl">
                <MonitorCog className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">Follow system</span>
                <span className="block text-xs text-base-content/60">
                  Dark → {themeLabel(SYSTEM_THEME_MAP.dark)} · Light → {themeLabel(SYSTEM_THEME_MAP.light)}
                  {systemMode ? ` · active: ${themeLabel(theme)}` : ""}
                </span>
              </span>
              {systemMode && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
            </button>
          </div>

          <div className="thin-scroll grid grid-cols-2 gap-2 overflow-y-auto px-5 pb-5">
            {filtered.map((name) => {
              const active = theme === name && !systemMode;
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => chooseTheme(name)}
                  aria-pressed={active}
                  className={cn(
                    "group flex flex-col gap-2 rounded-2xl border p-2.5 text-left transition-all",
                    active
                      ? "border-primary bg-primary/10 shadow-[0_10px_25px_-18px_var(--color-primary)]"
                      : "border-base-content/10 hover:border-primary/40 hover:bg-base-content/5",
                  )}
                >
                  <span
                    data-theme={name}
                    className="theme-swatch w-full justify-between px-2 py-1.5"
                    aria-hidden="true"
                  >
                    <span className="theme-dot bg-primary" />
                    <span className="theme-dot bg-secondary" />
                    <span className="theme-dot bg-accent" />
                    <span className="theme-dot bg-neutral" />
                    <span className="theme-dot border border-base-content/15 bg-base-100" />
                  </span>
                  <span className="flex items-center justify-between gap-1 px-0.5">
                    <span className="truncate text-xs font-bold">{themeLabel(name)}</span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="col-span-2 rounded-2xl border border-dashed border-base-content/15 px-4 py-6 text-center text-sm text-base-content/60">
                No themes match “{query}”.
              </p>
            )}
          </div>
        </div>
      )}

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={open ? "theme-picker-panel" : undefined}
        aria-label="Change colour theme"
        className="group flex items-center gap-2 rounded-full border border-base-content/15 bg-base-100/95 p-2 shadow-[0_18px_38px_-16px_rgba(0,0,0,0.65)] backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/50 sm:pr-4"
      >
        <span className="relative grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary via-secondary to-accent text-primary-content shadow-inner">
          <Palette className="h-4.5 w-4.5" aria-hidden="true" />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-base-100 bg-[var(--brand-gold)]" />
        </span>
        <span className="hidden flex-col items-start leading-tight sm:flex">
          <span className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-base-content/65">
            Theme
          </span>
          <span className="text-xs font-bold">{hydrated ? themeLabel(theme) : "Auto"}</span>
        </span>
      </button>
    </div>
  );
}
