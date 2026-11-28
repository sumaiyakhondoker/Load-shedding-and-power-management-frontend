import { LoadingIcon } from "@/components/ui/loading-icon";

export function SessionLoading({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f7f5] px-5">
      <output
        aria-live="polite"
        className="flex flex-col items-center gap-4 text-center text-sm font-medium text-[#52656b]"
      >
        <span className="flex size-16 items-center justify-center rounded-2xl border border-[#d9e8e0] bg-white text-[#147f73]">
          <LoadingIcon className="size-8" />
        </span>
        {message}
      </output>
    </main>
  );
}
