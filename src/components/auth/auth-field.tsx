"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import type { AuthFieldProps } from "@/lib/types";

export function AuthField({
  id,
  label,
  type,
  autoComplete,
  placeholder,
  registration,
  error,
  disabled = false,
}: AuthFieldProps) {
  const errorId = `${id}-error`;
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-3 block text-[11px] font-bold tracking-[0.04em] text-[#647980]"
      >
        {label}
      </label>
      <div className="relative">
        <input
          {...registration}
          id={id}
          type={isPassword && passwordVisible ? "text" : type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`h-[52px] w-full rounded-[14px] border border-[#dde8e4] bg-white px-[18px] text-sm text-[#17303b] outline-none focus:border-[#147f73] focus:ring-2 focus:ring-[#147f73]/20 disabled:cursor-not-allowed disabled:opacity-60 ${isPassword ? "pr-14" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            aria-controls={id}
            disabled={disabled}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-[14px] text-[#647980] hover:text-[#147f73] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {passwordVisible ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="mt-2 text-xs text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
