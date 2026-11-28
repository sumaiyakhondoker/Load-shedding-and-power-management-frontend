"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { SessionLoading } from "@/components/auth/session-loading";
import { useSession } from "@/components/auth/session-provider";
import { getRoleHome } from "@/lib/auth";
import { getSafeReturnPath } from "@/lib/auth-routes";
import type { AuthPageProps } from "@/lib/types";

export function AuthPage({ mode }: AuthPageProps) {
  const router = useRouter();
  const { status, user, error } = useSession();

  useEffect(() => {
    if (status === "authenticated" && user) {
      router.replace(
        getSafeReturnPath(
          new URLSearchParams(window.location.search).get("next"),
          user.role,
        ) ?? getRoleHome(user.role),
      );
    }
  }, [router, status, user]);

  if (status === "loading") {
    return <SessionLoading message="Checking your session…" />;
  }

  if (status === "authenticated") {
    return <SessionLoading message="Redirecting to your workspace…" />;
  }

  return (
    <AuthLayout>
      {status === "error" && (
        <p role="alert" className="mb-5 text-sm leading-5 text-[#8d302a]">
          Your previous session could not be restored
          {error ? `: ${error}` : ""}. You can still sign in.
        </p>
      )}
      {mode === "login" ? <LoginForm /> : <RegisterForm />}
    </AuthLayout>
  );
}
