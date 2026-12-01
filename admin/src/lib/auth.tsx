"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoadingBlock, RedirectBlock } from "@/components/motion/Motion";
import { ApiError, getMe, login as apiLogin } from "./api";
import type { AuthUser } from "./types";

const TOKEN_KEY = "ps_admin_token";
const USER_KEY = "ps_admin_user";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredAuth(): { token: string | null; user: AuthUser | null } {
  if (typeof window === "undefined") {
    return { token: null, user: null };
  }
  const token = localStorage.getItem(TOKEN_KEY);
  const rawUser = localStorage.getItem(USER_KEY);
  if (!token || !rawUser) {
    return { token: null, user: null };
  }
  try {
    return { token, user: JSON.parse(rawUser) as AuthUser };
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const persist = useCallback((nextToken: string, nextUser: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clear = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const stored = readStoredAuth();
    if (!stored.token || !stored.user) {
      setLoading(false);
      return;
    }

    setToken(stored.token);
    setUser(stored.user);

    getMe(stored.token)
      .then((me) => {
        if (me.role !== "admin") {
          clear();
          return;
        }
        persist(stored.token!, {
          id: me.id,
          email: me.email,
          role: me.role,
          name: me.name,
        });
      })
      .catch(() => {
        clear();
      })
      .finally(() => setLoading(false));
  }, [clear, persist]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await apiLogin(email, password);
      if (res.user.role !== "admin") {
        throw new ApiError(
          "Access denied. Only admin accounts can use this panel.",
          403,
        );
      }
      persist(res.accessToken, res.user);
    },
    [persist],
  );

  const logout = useCallback(() => {
    clear();
  }, [clear]);

  const value = useMemo(
    () => ({ user, token, loading, login, logout }),
    [user, token, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/")}`);
    }
  }, [loading, user, router, pathname]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <LoadingBlock label="Checking session…" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <RedirectBlock label="Redirecting to admin sign in…" />
      </div>
    );
  }

  return <>{children}</>;
}
