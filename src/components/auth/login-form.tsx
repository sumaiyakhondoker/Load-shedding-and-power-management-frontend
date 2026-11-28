"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback } from "react";
import { useForm } from "react-hook-form";
import { AuthField } from "@/components/auth/auth-field";
import {
  AuthModeSwitch,
  AuthPanelHeading,
  AuthSubmitButton,
} from "@/components/auth/auth-form-ui";
import { DemoLoginButtons } from "@/components/auth/demo-login-buttons";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { useAuthRequest } from "@/components/auth/use-auth-request";
import { LoadingIcon } from "@/components/ui/loading-icon";
import { loginSchema } from "@/lib/auth";
import type { LoginFormValues } from "@/lib/types";

export function LoginForm() {
  const authMutation = useAuthRequest();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const handleGoogleCredential = useCallback(
    (credential: string) =>
      authMutation.submit({ method: "google", idToken: credential }),
    [authMutation.submit],
  );

  return (
    <>
      <AuthPanelHeading
        title="Welcome back"
        description="Sign in to access your Gridline workspace."
      />
      <form
        className="mt-[42px]"
        onSubmit={form.handleSubmit((values) =>
          authMutation.submit({ method: "login", ...values }),
        )}
        noValidate
      >
        <div className="space-y-6">
          <AuthField
            id="login-email"
            label="EMAIL ADDRESS"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            registration={form.register("email")}
            error={form.formState.errors.email?.message}
            disabled={authMutation.isPending}
          />
          <AuthField
            id="login-password"
            label="PASSWORD"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            registration={form.register("password")}
            error={form.formState.errors.password?.message}
            disabled={authMutation.isPending}
          />
        </div>
        {authMutation.error && (
          <p className="mt-3 text-sm text-red-700" role="alert">
            {authMutation.error.message}
          </p>
        )}
        <div className="mt-7">
          <AuthSubmitButton
            pending={
              authMutation.isPending &&
              authMutation.variables?.method === "login"
            }
            disabled={authMutation.isPending}
            label="Sign in"
            pendingLabel="Signing in…"
          />
        </div>
      </form>

      <GoogleSignInButton
        onCredential={handleGoogleCredential}
        disabled={authMutation.isPending}
      />
      <DemoLoginButtons
        disabled={authMutation.isPending}
        pendingRole={
          authMutation.variables?.method === "demo"
            ? authMutation.variables.role
            : undefined
        }
        onLogin={(role) => authMutation.submit({ method: "demo", role })}
      />
      {authMutation.isPending &&
        authMutation.variables?.method === "google" && (
          <output className="mt-2 flex items-center justify-center gap-2 text-center text-sm text-[#647980]">
            <LoadingIcon />
            Signing in with Google…
          </output>
        )}
      <AuthModeSwitch mode="login" />
    </>
  );
}
