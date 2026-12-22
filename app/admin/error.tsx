"use client";

import Link from "next/link";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-slate-950">
        Unable to load administration view
      </h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Something went wrong while loading administration data. Please try
        again.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="min-h-11 rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
          onClick={reset}
          type="button"
        >
          Try again
        </button>
        <Link
          className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          href="/admin"
        >
          Admin overview
        </Link>
      </div>
    </section>
  );
}
