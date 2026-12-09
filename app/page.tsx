import Link from "next/link";

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-slate-950 px-6 text-white">
      <nav
        aria-label="Account"
        className="absolute right-5 top-5 flex items-center gap-4 text-sm sm:right-8 sm:top-8"
      >
        <Link className="font-medium text-slate-200 underline" href="/login">
          Sign in
        </Link>
        <Link
          className="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-500"
          href="/signup"
        >
          Create account
        </Link>
      </nav>
      <section className="w-full max-w-xl text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sky-400">
          FCSIT Indoor Navigator
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Find your way around campus
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-300">
          Foundation setup is ready. Room search and navigation will be added in the upcoming sprints.
        </p>
      </section>
    </main>
  );
}
