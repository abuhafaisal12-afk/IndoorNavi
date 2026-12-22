export default function NavigateLoading() {
  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-5 py-8 sm:py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="space-y-2">
          <div className="h-8 w-64 rounded bg-slate-200" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-200" />
        </div>
        <div className="h-48 rounded-2xl border border-slate-200 bg-white p-6" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-64 rounded-2xl border border-slate-200 bg-white lg:col-span-7" />
          <div className="h-64 rounded-2xl border border-slate-200 bg-white lg:col-span-5" />
        </div>
      </div>
    </main>
  );
}
