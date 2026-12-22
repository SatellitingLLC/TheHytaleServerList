"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { SessionInfo } from "@/lib/types";

type SupabaseBrowserClient = ReturnType<typeof createClient>;

type AuthContextValue = {
  /** Null while signed out, loading, or when Supabase is unreachable. */
  session: SessionInfo | null;
  ready: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  session: null,
  ready: false,
  refresh: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const clientRef = useRef<SupabaseBrowserClient | null>(null);
  const mountedRef = useRef(false);
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [ready, setReady] = useState(false);

  const loadSession = useCallback(async () => {
    const client = clientRef.current;
    if (!client) return;
    try {
      const {
        data: { user },
      } = await client.auth.getUser();
      if (!mountedRef.current) return;
      if (!user) {
        setSession(null);
        return;
      }
      const { data: profile } = await client
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      if (!mountedRef.current) return;
      setSession({
        user: { id: user.id, email: user.email },
        profile: profile ?? null,
        isAdmin: profile?.role === "admin",
      });
    } catch {
      if (mountedRef.current) setSession(null);
    } finally {
      if (mountedRef.current) setReady(true);
    }
  }, []);

  // The browser client is only created after mount so prerendered HTML and the
  // first client render always agree (signed out), avoiding hydration errors.
  useEffect(() => {
    mountedRef.current = true;
    const client = createClient();
    clientRef.current = client;
    let cancelled = false;

    const scheduleLoad = () => {
      setTimeout(() => {
        if (!cancelled) void loadSession();
      }, 0);
    };

    scheduleLoad();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event) => {
      // Defer reads so we never block the auth callback lock. INITIAL_SESSION
      // is already covered by the initial scheduled load above.
      if (event === "INITIAL_SESSION") return;
      scheduleLoad();
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
      clientRef.current = null;
      mountedRef.current = false;
    };
  }, [loadSession]);

  // Server actions (sign in, register) update session cookies and redirect.
  // Reload the header state whenever the route changes and when the tab
  // regains focus, so the UI reflects server-side cookie changes.
  const lastPathnameRef = useRef(pathname);
  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;
    const timer = setTimeout(() => {
      void loadSession();
    }, 0);
    return () => clearTimeout(timer);
  }, [pathname, loadSession]);

  useEffect(() => {
    const onFocus = () => {
      void loadSession();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadSession]);

  const refresh = useCallback(async () => {
    await loadSession();
  }, [loadSession]);

  const signOut = useCallback(async () => {
    const client = clientRef.current;
    if (client) {
      try {
        await client.auth.signOut();
      } catch {
        // Even if the network call fails, clear local UI state and refresh.
      }
    }
    setSession(null);
    router.push("/");
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({ session, ready, refresh, signOut }),
    [session, ready, refresh, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
