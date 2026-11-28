import type { UserRole } from "@/lib/types";

export const proxySessionCookie = "gridline:route-session";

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

export function getRouteRole(pathname: string): UserRole | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "ADMIN";
  if (pathname === "/technician" || pathname.startsWith("/technician/"))
    return "TECHNICIAN";
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/payment/success" ||
    pathname === "/payment/cancel"
  )
    return "CUSTOMER";
  return null;
}

export function getSafeReturnPath(value: string | null, role: UserRole) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return null;
  try {
    const url = new URL(value, "http://gridline.local");
    if (url.origin !== "http://gridline.local") return null;
    return getRouteRole(url.pathname) === role
      ? `${url.pathname}${url.search}${url.hash}`
      : null;
  } catch {
    return null;
  }
}
