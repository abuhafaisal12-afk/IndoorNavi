"use client";

import Link from "next/link";

export default function NavigateError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-5 py-12 text-center">
      <h1 className="text-2xl font-bold text-slate-950">
        Navigation is temporarily unavailable
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        We could not load the faculty navigation directory right now.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          className="min-h-11 rounded-lg bg-sky-700 px-5 text-sm font-semibold text-white hover:bg-sky-800"
          onClick={reset}
          type="button"
        >
          Try again
        </button>
        <Link
          className="min-h-11 inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          href="/search"
        >
          Back to room search
        </Link>
      </div>
    </main>
  );
}
