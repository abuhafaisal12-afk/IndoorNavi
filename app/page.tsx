export default function HomePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-950 px-6 text-white">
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
