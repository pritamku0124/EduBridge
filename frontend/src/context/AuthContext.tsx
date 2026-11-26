// Shares "who is logged in" with every component, without passing props down manually.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authService } from "../services/authService";
import { tokenStore } from "../services/api";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean; // true while we check a saved token on first load
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => Boolean(tokenStore.get()));

  // On first load: if a token was saved earlier, ask the backend who it belongs to.
  useEffect(() => {
    if (!tokenStore.get()) return;
    authService
      .me()
      .then(({ user }) => setUserState(user))
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authService.login(email, password);
    tokenStore.set(res.token);
    setUserState(res.user);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const res = await authService.register(name, email, password);
    tokenStore.set(res.token);
    setUserState(res.user);
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    try { sessionStorage.clear(); } catch { /* ignore */ }
    setUserState(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { user } = await authService.me();
    setUserState(user);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, signup, logout, setUser: setUserState, refreshUser }),
    [user, loading, login, signup, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
