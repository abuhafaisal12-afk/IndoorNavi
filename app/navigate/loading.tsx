export default function NavigateLoading() {
  return (
    <div className="fin-ambient-bg min-h-dvh px-5 py-10">
      <div className="mx-auto max-w-5xl animate-pulse space-y-6">
        <div className="h-5 w-44 rounded-lg bg-white/10" />
        <div className="h-9 w-64 rounded-lg bg-white/15" />
        <div className="h-44 rounded-3xl border border-white/10 bg-white/5" />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="h-72 rounded-3xl border border-white/10 bg-white/5 lg:col-span-7" />
          <div className="h-72 rounded-3xl border border-white/10 bg-white/5 lg:col-span-5" />
        </div>
      </div>
    </div>
  );
}
