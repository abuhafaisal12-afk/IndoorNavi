"use client";

import Link from "next/link";

export default function NavigateError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="fin-ambient-bg flex min-h-dvh items-center justify-center px-5 py-12">
      <section className="max-w-xl rounded-3xl border border-white/12 bg-[#171422]/90 p-6 shadow-xl sm:p-8">
        <h1 className="text-2xl font-bold text-white">
          Unable to load navigation
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Something went wrong while loading FCSIT navigation data. Please try
          again.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="fin-btn-primary min-h-11 rounded-xl px-4 text-sm font-semibold text-white"
            onClick={reset}
            type="button"
          >
            Try again
          </button>
          <Link
            className="inline-flex min-h-11 items-center rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10"
            href="/search"
          >
            Back to Find a room
          </Link>
        </div>
      </section>
    </div>
  );
}
