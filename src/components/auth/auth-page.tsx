"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { useSession } from "@/components/auth/session-provider";
import { getRoleHome } from "@/lib/auth";
import type { AuthPageProps } from "@/lib/types";

export function AuthPage({ mode }: AuthPageProps) {
  const router = useRouter();
  const { status, user, error } = useSession();

  useEffect(() => {
    if (status === "authenticated" && user) {
      router.replace(getRoleHome(user.role));
    }
  }, [router, status, user]);

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] text-sm text-[#647980]">
        <output>Checking your session…</output>
      </main>
    );
  }

  if (status === "authenticated") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] text-sm text-[#647980]">
        <output>Redirecting to your workspace…</output>
      </main>
    );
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
