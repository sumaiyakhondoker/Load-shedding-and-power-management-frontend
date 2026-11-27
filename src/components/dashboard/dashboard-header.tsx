"use client";

import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import type { DashboardHeaderProps } from "@/lib/types";

const storedUserSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
});

function getProfileInitials() {
  const storedUser = sessionStorage.getItem("gridlineUser");
  if (!storedUser) {
    return "?";
  }

  let userData: unknown;
  try {
    userData = JSON.parse(storedUser);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error("Stored user profile is not valid JSON.", error);
      return "?";
    }
    throw error;
  }

  const parsedUser = storedUserSchema.safeParse(userData);
  if (!parsedUser.success) {
    console.error("Stored user profile is invalid.", parsedUser.error);
    return "?";
  }

  const nameParts = parsedUser.data.name?.trim().split(/\s+/).filter(Boolean);
  const initials =
    nameParts && nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts.at(-1)?.[0]}`
      : nameParts?.[0]?.slice(0, 2);
  const emailPrefix = parsedUser.data.email
    ?.split("@")[0]
    ?.replace(/[^a-z0-9]/gi, "");

  return (initials || emailPrefix?.slice(0, 2) || "?").toUpperCase();
}

export function DashboardHeader({ title, subtitle }: DashboardHeaderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [profileInitials, setProfileInitials] = useState("?");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenu = useRef<HTMLDivElement>(null);
  const accountTrigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setProfileInitials(getProfileInitials());
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !accountMenu.current?.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        accountTrigger.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  function handleLogout() {
    sessionStorage.removeItem("gridlineAccessToken");
    sessionStorage.removeItem("gridlineUser");
    queryClient.clear();
    setAccountMenuOpen(false);
    router.replace("/login");
  }

  return (
    <header className="flex min-h-[82px] items-center justify-between gap-4 bg-white px-5 sm:px-8 lg:px-[42px]">
      <h1 className="text-[20px] leading-7 font-bold sm:text-[22px]">
        {title}
      </h1>
      <p className="hidden text-[12px] leading-4 font-medium text-[#647980] sm:block">
        {subtitle}
      </p>
      <div ref={accountMenu} className="relative">
        <button
          ref={accountTrigger}
          type="button"
          aria-haspopup="true"
          aria-expanded={accountMenuOpen}
          aria-label="Account options"
          onClick={() => setAccountMenuOpen((open) => !open)}
          className="flex cursor-pointer items-center gap-2 rounded-full p-1.5 text-[13px] font-semibold text-[#17303b] hover:bg-[#f4f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#147f73]"
        >
          <span
            id="profile"
            role="img"
            aria-label={`Profile initials ${profileInitials}`}
            className="relative size-[38px] shrink-0"
          >
            <Image
              src="/figma/dashboard-avatar.svg"
              alt=""
              width={38}
              height={38}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[11px] leading-none font-bold text-[#147f73]">
              {profileInitials}
            </span>
          </span>
          <ChevronDown aria-hidden="true" className="size-4" />
        </button>
        {accountMenuOpen && (
          <div className="absolute top-full right-0 z-20 mt-2 w-48 rounded-[12px] border border-[#dde8e4] bg-white p-1.5 shadow-[0_12px_30px_rgba(17,43,50,0.12)]">
            <Link
              href="/dashboard#profile"
              onClick={() => setAccountMenuOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm text-[#17303b] hover:bg-[#f4f7f5]"
            >
              Account
            </Link>
            <div className="my-1 border-t border-[#e7efec]" />
            <button
              type="button"
              onClick={handleLogout}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#b42318] hover:bg-[#fff1f0]"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
