"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import type { GoogleSignInButtonProps } from "@/lib/types";

let initializedClientId: string | undefined;
let activeCredentialHandler: ((credential: string) => void) | undefined;

export function GoogleSignInButton({
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const button = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeCredentialHandler = onCredential;
    return () => {
      if (activeCredentialHandler === onCredential) {
        activeCredentialHandler = undefined;
      }
    };
  }, [onCredential]);

  const initializeGoogle = useCallback(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google || !button.current) {
      toast.error(
        "Google sign-in is unavailable. Check the local Google configuration.",
      );
      return;
    }

    if (initializedClientId !== clientId) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => activeCredentialHandler?.(credential),
      });
      initializedClientId = clientId;
    }

    button.current.replaceChildren();
    window.google.accounts.id.renderButton(button.current, {
      type: "standard",
      theme: "outline",
      size: "large",
      text: "continue_with",
      width: Math.min(400, button.current.clientWidth || 400),
    });
  }, []);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={initializeGoogle}
        onError={() => toast.error("Could not load Google sign-in.")}
      />
      <div
        ref={button}
        className={`mt-5 flex min-h-[44px] w-full justify-center ${
          disabled ? "pointer-events-none opacity-60" : ""
        }`}
      />
    </>
  );
}
