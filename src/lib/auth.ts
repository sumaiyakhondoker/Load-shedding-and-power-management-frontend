import { z } from "zod";
import { apiPost } from "@/lib/api-client";
import type {
  AuthRequest,
  AuthSession,
  AuthUser,
  LoginFormValues,
  RegisterFormValues,
  UserRole,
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

const userRoleSchema: z.ZodType<UserRole, UserRole> = z.enum([
  "ADMIN",
  "TECHNICIAN",
  "CUSTOMER",
]);

const authUserSchema: z.ZodType<AuthUser, AuthUser> = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
  role: userRoleSchema,
  phone: z.string().nullable().optional(),
  areaId: z.string().nullable().optional(),
  createdAt: z.string().optional(),
});

const authDataSchema: z.ZodType<AuthSession, AuthSession> = z.object({
  accessToken: z.string().min(1),
  user: authUserSchema,
});

export function parseAuthUser(value: unknown): AuthUser {
  return authUserSchema.parse(value);
}

export async function submitAuthRequest(
  input: AuthRequest,
): Promise<AuthSession> {
  const { method, ...credentials } = input;
  const data = await apiPost<unknown>(`/api/v1/auth/${method}`, credentials, {
    authenticated: false,
    retryOnUnauthorized: false,
  });
  return authDataSchema.parse(data);
}

export function getRoleHome(role: UserRole) {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "TECHNICIAN":
      return "/technician";
    case "CUSTOMER":
      return "/dashboard";
  }
}
