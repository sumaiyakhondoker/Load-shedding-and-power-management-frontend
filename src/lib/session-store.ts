import { create } from "zustand";
import type { AuthUser } from "@/lib/types";

export type SessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "error";

type SessionState = {
  status: SessionStatus;
  user: AuthUser | null;
  error: string | null;
};

export const useSessionStore = create<SessionState>(() => ({
  status: "loading",
  user: null,
  error: null,
}));
