"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { mockAdminUser, type AdminUser } from "@/lib/auth";

type AuthContextValue = {
  user: AdminUser | null;
  loginWithEmail: (email: string) => void;
  loginWithGoogle: () => void;
  logout: () => void;
  updateUser: (updates: Partial<AdminUser>) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function hasSessionCookie() {
  if (typeof document === "undefined") {
    return false;
  }

  return document.cookie
    .split(";")
    .some((cookie) => cookie.trim().startsWith("admin-session="));
}

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode;
  initialUser?: AdminUser | null;
}) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);

  const setMockSession = useCallback(() => {
    document.cookie = "admin-session=mock; path=/; max-age=604800; SameSite=Lax";
  }, []);

  const loginWithEmail = useCallback(
    (email: string) => {
      void email;
      setMockSession();
      setUser(mockAdminUser);
    },
    [setMockSession],
  );

  const loginWithGoogle = useCallback(() => {
    setMockSession();
    setUser(mockAdminUser);
  }, [setMockSession]);

  const logout = useCallback(() => {
    document.cookie = "admin-session=; path=/; max-age=0; SameSite=Lax";
    setUser(null);
  }, []);

  const updateUser = useCallback((updates: Partial<AdminUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      let newFallback = prev.avatarFallback;
      if (updates.name) {
        newFallback = updates.name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
      }
      return { ...prev, ...updates, avatarFallback: newFallback };
    });
  }, []);

  const value = useMemo(
    () => ({ user, loginWithEmail, loginWithGoogle, logout, updateUser }),
    [user, loginWithEmail, loginWithGoogle, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
