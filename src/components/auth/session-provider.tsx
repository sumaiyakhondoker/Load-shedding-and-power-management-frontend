"use client";

import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useCallback, useEffect } from "react";
import { ApiError, apiGet, apiPost, setAccessToken } from "@/lib/api-client";
import { parseAuthUser } from "@/lib/auth";
import { setProxySessionHint } from "@/lib/proxy-session";
import { useSessionStore } from "@/lib/session-store";
import type { AuthSession, AuthUser } from "@/lib/types";

let sessionEpoch = 0;

function clearSession(queryClient: QueryClient) {
  sessionEpoch += 1;
  setAccessToken(null);
  setProxySessionHint("signed-out");
  useSessionStore.setState({
    status: "unauthenticated",
    user: null,
    error: null,
  });
  queryClient.clear();
}

async function restoreSession(queryClient: QueryClient) {
  const epoch = sessionEpoch;
  useSessionStore.setState({ status: "loading", error: null });
  try {
    const currentUser = await apiGet<unknown>("/api/v1/users/me");
    if (sessionEpoch !== epoch) return;
    const user = parseAuthUser(currentUser);
    setProxySessionHint(user.role);
    useSessionStore.setState({
      user,
      status: "authenticated",
    });
  } catch (error) {
    if (sessionEpoch !== epoch) return;
    if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
      clearSession(queryClient);
      return;
    }

    useSessionStore.setState({
      error:
        error instanceof Error
          ? error.message
          : "The session service returned an unexpected error.",
      status: "error",
    });
  }
}

async function establishSession(
  queryClient: QueryClient,
  session: AuthSession,
): Promise<AuthUser | null> {
  const epoch = ++sessionEpoch;
  queryClient.clear();
  setAccessToken(session.accessToken);
  useSessionStore.setState({
    user: null,
    error: null,
    status: "loading",
  });

  try {
    const currentUser = parseAuthUser(
      await apiGet<unknown>("/api/v1/users/me"),
    );
    if (sessionEpoch !== epoch) return null;
    setProxySessionHint(currentUser.role);
    useSessionStore.setState({
      user: currentUser,
      status: "authenticated",
    });
    return currentUser;
  } catch (restoreError) {
    if (sessionEpoch !== epoch) return null;
    if (
      restoreError instanceof ApiError &&
      [401, 403, 404].includes(restoreError.status)
    ) {
      clearSession(queryClient);
      return null;
    }

    setAccessToken(null);
    queryClient.clear();
    useSessionStore.setState({
      user: null,
      error:
        restoreError instanceof Error
          ? restoreError.message
          : "The profile service returned an unexpected error.",
      status: "error",
    });
    return null;
  }
}

async function logout(queryClient: QueryClient) {
  clearSession(queryClient);
  await apiPost<unknown>("/api/v1/auth/logout", undefined, {
    authenticated: false,
    retryOnUnauthorized: false,
  });
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleSessionExpired = () => clearSession(queryClient);
    window.addEventListener("gridline:session-expired", handleSessionExpired);
    void restoreSession(queryClient);
    return () => {
      window.removeEventListener(
        "gridline:session-expired",
        handleSessionExpired,
      );
    };
  }, [queryClient]);

  return children;
}

export function useSession() {
  const queryClient = useQueryClient();
  const status = useSessionStore((state) => state.status);
  const user = useSessionStore((state) => state.user);
  const error = useSessionStore((state) => state.error);

  const restore = useCallback(() => restoreSession(queryClient), [queryClient]);
  const establish = useCallback(
    (session: AuthSession) => establishSession(queryClient, session),
    [queryClient],
  );
  const signOut = useCallback(() => logout(queryClient), [queryClient]);

  return {
    status,
    user,
    error,
    restoreSession: restore,
    establishSession: establish,
    logout: signOut,
  };
}
