import Link from "next/link";
import Form from "next/form";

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
          Find rooms by code or search by Malay or English name. Room details
          are available without signing in.
        </p>
        <Form action="/search" className="mt-8 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="home-room-search">
            Search FCSIT rooms
          </label>
          <input
            className="min-h-12 flex-1 rounded-lg border border-slate-600 bg-white px-4 text-base text-slate-950 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-300"
            id="home-room-search"
            maxLength={100}
            name="q"
            placeholder="Room code or name"
            type="search"
          />
          <button
            className="min-h-12 rounded-lg bg-sky-600 px-6 font-semibold text-white hover:bg-sky-500"
            type="submit"
          >
            Search rooms
          </button>
        </Form>
        <Link
          className="mt-4 inline-block text-sm font-medium text-slate-200 underline"
          href="/search"
        >
          Browse room directory
        </Link>
      </section>
    </main>
  );
}
