export default function BookingsLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-5 w-40 rounded-lg bg-white/10" />
      <div className="h-9 w-56 rounded-lg bg-white/15" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-96 rounded-3xl border border-white/10 bg-white/5 lg:col-span-7" />
        <div className="h-96 rounded-3xl border border-white/10 bg-white/5 lg:col-span-5" />
      </div>
    </div>
  );
}
