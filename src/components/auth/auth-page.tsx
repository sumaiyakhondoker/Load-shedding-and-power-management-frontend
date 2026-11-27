import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import type { AuthPageProps } from "@/lib/types";

export function AuthPage({ mode }: AuthPageProps) {
  return (
    <AuthLayout>
      {mode === "login" ? <LoginForm /> : <RegisterForm />}
    </AuthLayout>
  );
}
