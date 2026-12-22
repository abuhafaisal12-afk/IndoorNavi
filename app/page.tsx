import Link from "next/link";
import { RoomSearchBox } from "@/components/search/RoomSearchBox";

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
        <div className="mt-8">
          <RoomSearchBox
            buttonLabel="Search rooms"
            placeholder="Room code or name"
            variant="dark"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-5 text-sm font-medium text-slate-200">
          <Link className="underline" href="/search">
            Browse room directory
          </Link>
          <Link className="underline" href="/navigate">
            Navigate campus
          </Link>
        </div>
      </section>
    </main>
  );
}
