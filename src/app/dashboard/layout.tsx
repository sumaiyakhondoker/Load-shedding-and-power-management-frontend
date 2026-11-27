"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  const router = useRouter();
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    if (!sessionStorage.getItem("gridlineAccessToken")) {
      router.replace("/login");
      return;
    }

    setHasSession(true);
  }, [router]);

  if (!hasSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] text-sm text-[#647980]">
        <output>Checking your session…</output>
      </main>
    );
  }

  return children;
}
