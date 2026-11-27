"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f7f5] px-6 text-center text-[#17303b]">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-[#647980]">
        We could not load this page. Please try again.
      </p>
      <div className="mt-7 flex gap-3">
        <Button onClick={retry} className="bg-[#147f73] text-white">
          Try again
        </Button>
        <Link
          href="/"
          className="rounded-lg border border-[#dde8e4] px-4 py-2 text-sm font-semibold"
        >
          Home
        </Link>
      </div>
    </main>
  );
}
