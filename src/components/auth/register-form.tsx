"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { AuthField } from "@/components/auth/auth-field";
import {
  AuthModeSwitch,
  AuthPanelHeading,
  AuthSubmitButton,
} from "@/components/auth/auth-form-ui";
import { useAuthRequest } from "@/components/auth/use-auth-request";
import { registerSchema } from "@/lib/auth";
import type { RegisterFormValues } from "@/lib/types";

export function RegisterForm() {
  const authMutation = useAuthRequest();
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  return (
    <>
      <AuthPanelHeading
        title="Create your account"
        description="Get started with your Gridline customer account."
      />
      <form
        className="mt-8"
        onSubmit={form.handleSubmit(({ name, email, password }) =>
          authMutation.submit({ method: "register", name, email, password }),
        )}
        noValidate
      >
        <div className="space-y-5">
          <AuthField
            id="register-name"
            label="FULL NAME"
            type="text"
            autoComplete="name"
            placeholder="Enter full name"
            registration={form.register("name")}
            error={form.formState.errors.name?.message}
            disabled={authMutation.isPending}
          />
          <AuthField
            id="register-email"
            label="EMAIL ADDRESS"
            type="email"
            autoComplete="email"
            placeholder="Enter email address"
            registration={form.register("email")}
            error={form.formState.errors.email?.message}
            disabled={authMutation.isPending}
          />
          <AuthField
            id="register-password"
            label="PASSWORD"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            registration={form.register("password")}
            error={form.formState.errors.password?.message}
            disabled={authMutation.isPending}
          />
          <AuthField
            id="register-confirm-password"
            label="CONFIRM PASSWORD"
            type="password"
            autoComplete="new-password"
            placeholder="Confirm your password"
            registration={form.register("confirmPassword")}
            error={form.formState.errors.confirmPassword?.message}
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
            pending={authMutation.isPending}
            label="Create account"
            pendingLabel="Creating account…"
          />
        </div>
      </form>
      <AuthModeSwitch mode="register" />
    </>
  );
}
