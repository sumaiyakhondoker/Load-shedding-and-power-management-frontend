"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSession } from "@/components/auth/session-provider";
import { getRoleHome, submitAuthRequest } from "@/lib/auth";

export function useAuthRequest() {
  const router = useRouter();
  const { establishSession } = useSession();

  return useMutation({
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
      router.replace(getRoleHome(user.role));
    },
    onError: (error) => toast.error(error.message || "Authentication failed."),
  });
}
