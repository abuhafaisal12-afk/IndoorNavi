export default function AdminPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center px-5 py-10">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          Administration
        </p>
        <h1 className="mt-3 text-2xl font-bold text-slate-950">
          Admin access confirmed
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Your administrator role is verified. Administration tools will be
          added in a later sprint.
        </p>
      </section>
    </main>
  );
}
