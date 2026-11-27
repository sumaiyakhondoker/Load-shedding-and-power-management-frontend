import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f7f5] px-6 text-center text-[#17303b]">
      <p className="text-sm font-bold text-[#147f73]">404</p>
      <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-[#647980]">
        The page you requested could not be found.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-xl bg-[#147f73] px-5 py-3 text-sm font-semibold text-white"
      >
        Return home
      </Link>
    </main>
  );
}
