import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AuthUser, UserRole } from "../api/auth.js";
import { demoLogin, getCurrentUser, logout as clearSession } from "../api/auth.js";
import { getAuthToken } from "../api/client.js";

interface AuthContextValue {
  user: AuthUser | null;
  isCheckingSession: boolean;
  isLoggingIn: boolean;
  error: string | null;
  login: (role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function restoreSession() {
      if (!getAuthToken()) {
        setIsCheckingSession(false);
        return;
      }

      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        clearSession();
      } finally {
        setIsCheckingSession(false);
      }
    }

    void restoreSession();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isCheckingSession,
      isLoggingIn,
      error,
      async login(role: UserRole) {
        setIsLoggingIn(true);
        setError(null);

        try {
          const session = await demoLogin(role);
          setUser(session.user);
        } catch (requestError) {
          setError(requestError instanceof Error ? requestError.message : "Could not start demo session.");
        } finally {
          setIsLoggingIn(false);
        }
      },
      logout() {
        clearSession();
        setUser(null);
        setError(null);
      }
    }),
    [error, isCheckingSession, isLoggingIn, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
