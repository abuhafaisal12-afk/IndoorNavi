export default function BookingsLoading() {
  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-5 py-10">
      <div className="animate-pulse space-y-6">
        <div className="h-5 w-40 rounded bg-slate-200" />
        <div className="h-9 w-56 rounded bg-slate-200" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-96 rounded-2xl border border-slate-200 bg-white lg:col-span-6" />
          <div className="h-96 rounded-2xl border border-slate-200 bg-white lg:col-span-6" />
        </div>
      </div>
    </main>
  );
}
