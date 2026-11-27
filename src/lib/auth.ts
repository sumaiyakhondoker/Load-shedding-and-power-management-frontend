import { z } from "zod";
import type {
  AuthRequest,
  AuthResponse,
  AuthSession,
  LoginFormValues,
  RegisterFormValues,
} from "@/lib/types";

export const loginSchema: z.ZodType<LoginFormValues, LoginFormValues> =
  z.object({
    email: z.string().trim().email("Enter a valid email address."),
    password: z.string().min(1, "Enter your password."),
  });

export const registerSchema: z.ZodType<RegisterFormValues, RegisterFormValues> =
  z
    .object({
      name: z
        .string()
        .trim()
        .min(2, "Name must be at least 2 characters.")
        .max(255, "Name must be 255 characters or fewer."),
      email: z.string().trim().email("Enter a valid email address."),
      password: z
        .string()
        .min(8, "Password must be at least 8 characters.")
        .max(72, "Password must be 72 characters or fewer."),
      confirmPassword: z.string().min(1, "Confirm your password."),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: "Passwords do not match.",
      path: ["confirmPassword"],
    });

const authDataSchema: z.ZodType<AuthSession, AuthSession> = z.object({
  accessToken: z.string().min(1),
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email(),
    role: z.string(),
  }),
});

const authResponseSchema: z.ZodType<AuthResponse, AuthResponse> = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  data: authDataSchema.optional(),
});

export async function submitAuthRequest(
  input: AuthRequest,
): Promise<AuthSession> {
  const { method, ...credentials } = input;
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}/api/v1/auth/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(credentials),
    },
  );
  const payload: unknown = await response.json();
  const result = authResponseSchema.safeParse(payload);

  if (!response.ok) {
    throw new Error(
      (result.success && result.data.message) ||
        `Authentication failed (${response.status}).`,
    );
  }

  if (!result.success) {
    throw new Error("The authentication server returned an invalid response.");
  }

  if (!result.data.success || !result.data.data) {
    throw new Error(result.data.message || "Authentication failed.");
  }

  return result.data.data;
}
