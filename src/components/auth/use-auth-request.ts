"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { submitAuthRequest } from "@/lib/auth";

export function useAuthRequest() {
  const router = useRouter();

  return useMutation({
    mutationFn: submitAuthRequest,
    onSuccess: (session, request) => {
      sessionStorage.setItem("gridlineAccessToken", session.accessToken);
      sessionStorage.setItem("gridlineUser", JSON.stringify(session.user));
      toast.success(
        request.method === "register"
          ? "Account created successfully"
          : "Signed in successfully",
      );
      router.replace("/dashboard");
    },
    onError: (error) => toast.error(error.message || "Authentication failed."),
  });
}
