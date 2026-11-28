"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { LoadingIcon } from "@/components/ui/loading-icon";
import type { GoogleSignInButtonProps } from "@/lib/types";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
let activeCredentialHandler: ((credential: string) => void) | undefined;

export function GoogleSignInButton({
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const button = useRef<HTMLDivElement>(null);
  const disabledRef = useRef(disabled);
  const [state, setState] = useState<"loading" | "ready" | "error">(
    clientId ? "loading" : "error",
  );

  useEffect(() => {
    disabledRef.current = disabled;
    activeCredentialHandler = onCredential;
    return () => {
      if (activeCredentialHandler === onCredential) {
        activeCredentialHandler = undefined;
      }
    };
  }, [disabled, onCredential]);

  useEffect(() => {
    if (state !== "loading") return;
    const timeout = window.setTimeout(() => setState("error"), 12000);
    return () => window.clearTimeout(timeout);
  }, [state]);

  const initializeGoogle = useCallback(() => {
    if (!clientId || !window.google?.accounts.id || !button.current) {
      setState("error");
      return;
    }

    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          if (credential && !disabledRef.current) {
            activeCredentialHandler?.(credential);
          }
        },
      });
      button.current.replaceChildren();
      window.google.accounts.id.renderButton(button.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        width: Math.min(400, button.current.clientWidth || 400),
      });
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  return (
    <section aria-label="Google sign in" className="mt-6">
      <div className="flex items-center gap-3 text-[#81918f]">
        <span className="h-px flex-1 bg-[#e5edeb]" />
        <span className="text-xs font-medium">Or continue with</span>
        <span className="h-px flex-1 bg-[#e5edeb]" />
      </div>
      {clientId && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={initializeGoogle}
          onError={() => setState("error")}
        />
      )}
      <div
        ref={button}
        aria-disabled={disabled || state !== "ready"}
        inert={disabled || state !== "ready"}
        className={`mt-4 flex min-h-11 w-full justify-center ${disabled || state !== "ready" ? "pointer-events-none opacity-60" : ""}`}
      />
      {state === "loading" && (
        <output className="mt-2 flex items-center justify-center gap-2 text-center text-xs text-[#647980]">
          <LoadingIcon />
          Loading Google sign-in…
        </output>
      )}
      {state === "error" && (
        <p className="mt-2 text-center text-xs text-[#8d302a]" role="alert">
          {clientId
            ? "Google sign-in could not load. Use your email and password, or try again later."
            : "Google sign-in is not configured for this site."}
        </p>
      )}
    </section>
  );
}
