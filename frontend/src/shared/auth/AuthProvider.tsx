import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { loginRequest, meRequest, registerRequest } from "@/features/auth/api/authApi";
import type { LoginInput, SignupInput } from "@/features/auth/types";
import { ApiError } from "@/shared/api/client";
import type { PublicUser } from "@/shared/types/user";

const TOKEN_KEY = "hostel.token";

function getTokenRemainingMs(token: string): number | null {
  try {
    const [, payloadPart] = token.split(".");
    if (!payloadPart) return null;
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== "number") return null;
    return payload.exp * 1000 - Date.now();
  } catch {
    return null;
  }
}

type AuthContextValue = {
  token: string | null;
  user: PublicUser | null;
  loading: boolean;
  login: (input: LoginInput) => Promise<PublicUser>;
  register: (input: SignupInput) => Promise<PublicUser>;
  logout: () => void;
  setUser: (user: PublicUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<PublicUser | null>(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));
  const skipRestore = useRef(false);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    if (skipRestore.current) {
      skipRestore.current = false;
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    meRequest(token)
      .then((current) => {
        if (!cancelled) setUser(current);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const persist = useCallback((nextToken: string, nextUser: PublicUser) => {
    skipRestore.current = true;
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const result = await loginRequest(input);
    persist(result.token, result.user);
    return result.user;
  }, [persist]);

  const register = useCallback(async (input: SignupInput) => {
    const result = await registerRequest(input);
    persist(result.token, result.user);
    return result.user;
  }, [persist]);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    if (!token) return;
    const remainingMs = getTokenRemainingMs(token);
    if (remainingMs === null) return;
    if (remainingMs <= 0) {
      logout();
      return;
    }
    const timer = window.setTimeout(logout, remainingMs);
    return () => window.clearTimeout(timer);
  }, [token, logout]);

  const value = useMemo(
    () => ({ token, user, loading, login, register, logout, setUser }),
    [token, user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
