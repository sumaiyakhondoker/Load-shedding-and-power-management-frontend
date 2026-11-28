"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";
import { toast } from "sonner";
import { useSession } from "@/components/auth/session-provider";
import { getRoleHome, submitAuthRequest } from "@/lib/auth";
import { getSafeReturnPath } from "@/lib/auth-routes";
import type { AuthRequest } from "@/lib/types";

export function useAuthRequest() {
  const router = useRouter();
  const { establishSession } = useSession();
  const inFlight = useRef(false);

  const mutation = useMutation({
    mutationFn: submitAuthRequest,
    onSuccess: async (session, request) => {
      const user = await establishSession(session);
      if (!user) {
        toast.error("Sign-in succeeded, but your profile could not be loaded.");
        return;
      }

      toast.success(
        request.method === "register"
          ? "Account created successfully"
          : "Signed in successfully",
      );
      router.replace(
        getSafeReturnPath(
          new URLSearchParams(window.location.search).get("next"),
          user.role,
        ) ?? getRoleHome(user.role),
      );
    },
    onError: (error) => toast.error(error.message || "Authentication failed."),
  });

  const submit = useCallback(
    (request: AuthRequest) => {
      if (inFlight.current) return;
      inFlight.current = true;
      mutation.mutate(request, {
        onSettled: () => {
          inFlight.current = false;
        },
      });
    },
    [mutation.mutate],
  );

  return { ...mutation, submit };
}
