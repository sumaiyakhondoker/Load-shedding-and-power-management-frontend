import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <main className="min-h-screen bg-[#f4f7f5] p-6 sm:p-10">
      <output className="mx-auto mb-6 flex max-w-[1200px] items-center gap-2 text-sm font-medium text-[#147f73]">
        <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
        Loading page…
      </output>
      <div aria-hidden="true" className="mx-auto max-w-[1200px] space-y-6">
        <div className="h-20 animate-pulse rounded-xl bg-white" />
        <div className="h-12 w-2/5 animate-pulse rounded-xl bg-white" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-xl bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
