export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-4 w-36 rounded bg-slate-200" />
      <div className="h-9 w-64 rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
        <div className="h-28 rounded-2xl border border-slate-200 bg-white" />
      </div>
      <div className="h-80 rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}
