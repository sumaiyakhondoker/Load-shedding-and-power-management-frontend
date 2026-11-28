import { type NextRequest, NextResponse } from "next/server";
import {
  getRoleHome,
  getRouteRole,
  proxySessionCookie,
} from "@/lib/auth-routes";
import type { UserRole } from "@/lib/types";

const roles: UserRole[] = ["ADMIN", "TECHNICIAN", "CUSTOMER"];

export function proxy(request: NextRequest) {
  const requiredRole = getRouteRole(request.nextUrl.pathname);
  if (!requiredRole) return NextResponse.next();

  // The browser's access token and the refresh cookie are unavailable on page
  // requests. This short-lived hint only speeds up redirects; RoleGuard and the
  // backend still verify the real session and permissions.
  const hint = request.cookies.get(proxySessionCookie)?.value;
  if (hint === "signed-out") {
    const login = new URL("/login", request.url);
    login.searchParams.set(
      "next",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );
    return NextResponse.redirect(login);
  }

  if (roles.includes(hint as UserRole) && hint !== requiredRole) {
    return NextResponse.redirect(
      new URL(getRoleHome(hint as UserRole), request.url),
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/technician/:path*",
    "/payment/success",
    "/payment/cancel",
  ],
};
