"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ApiError,
  apiGet,
  apiPost,
  refreshAccessToken,
  setAccessToken,
} from "@/lib/api-client";
import { parseAuthUser } from "@/lib/auth";
import type { AuthSession, AuthUser } from "@/lib/types";

export type SessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

type SessionContextValue = {
  status: SessionStatus;
  user: AuthUser | null;
  error: string | null;
  establishSession: (session: AuthSession) => Promise<AuthUser | null>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sessionEpoch = useRef(0);

  const clearSession = useCallback(() => {
    sessionEpoch.current += 1;
    setAccessToken(null);
    setUser(null);
    setError(null);
    setStatus("unauthenticated");
    queryClient.clear();
  }, [queryClient]);

  const restoreSession = useCallback(async () => {
    const epoch = sessionEpoch.current;
    setStatus("loading");
    setError(null);
    try {
      await refreshAccessToken();
      const currentUser = await apiGet<unknown>("/api/v1/users/me");
      if (sessionEpoch.current !== epoch) return;
      setUser(parseAuthUser(currentUser));
      setStatus("authenticated");
    } catch (error) {
      if (sessionEpoch.current !== epoch) return;
      if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
        clearSession();
        return;
      }

      setError(
        error instanceof Error
          ? error.message
          : "The session service returned an unexpected error.",
      );
      setStatus("error");
    }
  }, [clearSession]);

  const establishSession = useCallback(
    async (session: AuthSession) => {
      const epoch = ++sessionEpoch.current;
      queryClient.clear();
      setAccessToken(session.accessToken);
      setUser(null);
      setError(null);
      setStatus("loading");

      try {
        const currentUser = parseAuthUser(
          await apiGet<unknown>("/api/v1/users/me"),
        );
        if (sessionEpoch.current !== epoch) return null;
        setUser(currentUser);
        setStatus("authenticated");
        return currentUser;
      } catch (restoreError) {
        if (sessionEpoch.current !== epoch) return null;
        if (
          restoreError instanceof ApiError &&
          [401, 403, 404].includes(restoreError.status)
        ) {
          clearSession();
          return null;
        }

        setAccessToken(null);
        setUser(null);
        queryClient.clear();
        setError(
          restoreError instanceof Error
            ? restoreError.message
            : "The profile service returned an unexpected error.",
        );
        setStatus("error");
        return null;
      }
    },
    [clearSession, queryClient],
  );

  const logout = useCallback(async () => {
    clearSession();
    await apiPost<unknown>("/api/v1/auth/logout", undefined, {
      authenticated: false,
      retryOnUnauthorized: false,
    });
  }, [clearSession]);

  useEffect(() => {
    const handleSessionExpired = () => clearSession();
    window.addEventListener("gridline:session-expired", handleSessionExpired);
    void restoreSession();
    return () => {
      window.removeEventListener(
        "gridline:session-expired",
        handleSessionExpired,
      );
    };
  }, [clearSession, restoreSession]);

  const value = useMemo(
    () => ({ status, user, error, establishSession, logout, restoreSession }),
    [status, user, error, establishSession, logout, restoreSession],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error("useSession must be used within a SessionProvider.");
  }
  return session;
}
