import { proxySessionCookie } from "@/lib/auth-routes";
import type { UserRole } from "@/lib/types";

// This cookie is only a navigation hint. API authorization remains on the backend.
export function setProxySessionHint(role: UserRole | "signed-out") {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  // biome-ignore lint/suspicious/noDocumentCookie: This non-sensitive route hint must be available to Proxy on navigation requests.
  document.cookie = `${proxySessionCookie}=${role}; Path=/; Max-Age=600; SameSite=Lax${secure}`;
}
