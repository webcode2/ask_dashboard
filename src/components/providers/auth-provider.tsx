"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { mockAdminUser, type AdminUser } from "@/lib/auth";
import { fetchCurrentStaff } from "@/lib/api/auth";
import {
  isAuthBypassEnabled,
  isFirebaseConfigured,
  loginWithEmailPassword,
  loginWithGooglePopup,
  logoutFirebase,
  subscribeToAuthChanges,
} from "@/lib/firebase";
import { sanitizeStaffAccessError } from "@/lib/user-facing-errors";

type AuthContextValue = {
  user: AdminUser | null;
  isInitializing: boolean;
  authError: string | null;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<AdminUser>) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function staffToAdminUser(staff: {
  uid: string;
  name: string;
  email: string;
  role: AdminUser["role"];
}): AdminUser {
  return {
    id: staff.uid,
    name: staff.name,
    email: staff.email,
    role: staff.role,
    avatarFallback: staff.name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2),
  };
}

function setSessionCookie(active: boolean) {
  if (active) {
    document.cookie = "admin-session=1; path=/; max-age=604800; SameSite=Lax";
  } else {
    document.cookie = "admin-session=; path=/; max-age=0; SameSite=Lax";
  }
}

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode;
  initialUser?: AdminUser | null;
}) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [isInitializing, setIsInitializing] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const hydrateStaffProfile = useCallback(async () => {
    const staff = await fetchCurrentStaff();
    setUser(staffToAdminUser(staff));
    setSessionCookie(true);
    setAuthError(null);
  }, []);

  useEffect(() => {
    if (isAuthBypassEnabled()) {
      setIsInitializing(false);
      return;
    }

    if (!isFirebaseConfigured()) {
      setIsInitializing(false);
      setAuthError("Firebase auth is not configured.");
      return;
    }

    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setSessionCookie(false);
        setIsInitializing(false);
        return;
      }

      try {
        await hydrateStaffProfile();
      } catch (error) {
        setUser(null);
        setSessionCookie(false);
        setAuthError(sanitizeStaffAccessError(error));
        await logoutFirebase();
      } finally {
        setIsInitializing(false);
      }
    });

    return unsubscribe;
  }, [hydrateStaffProfile]);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);

      if (isAuthBypassEnabled()) {
        setSessionCookie(true);
        setUser({ ...mockAdminUser, email: email.trim() || mockAdminUser.email });
        return;
      }

      await loginWithEmailPassword(email, password);
      await hydrateStaffProfile();
    },
    [hydrateStaffProfile],
  );

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);

    if (isAuthBypassEnabled()) {
      setSessionCookie(true);
      setUser(mockAdminUser);
      return;
    }

    await loginWithGooglePopup();
    await hydrateStaffProfile();
  }, [hydrateStaffProfile]);

  const logout = useCallback(() => {
    setSessionCookie(false);
    setUser(null);
    setAuthError(null);
    void logoutFirebase();
  }, []);

  const updateUser = useCallback((updates: Partial<AdminUser>) => {
    setUser((prev) => {
      if (!prev) return null;

      let avatarFallback = prev.avatarFallback;
      if (updates.name) {
        avatarFallback = updates.name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
      }

      return { ...prev, ...updates, avatarFallback };
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isInitializing,
      authError,
      loginWithEmail,
      loginWithGoogle,
      logout,
      updateUser,
    }),
    [user, isInitializing, authError, loginWithEmail, loginWithGoogle, logout, updateUser],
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
