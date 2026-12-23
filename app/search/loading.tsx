export default function SearchLoading() {
  return (
    <div className="fin-ambient-bg min-h-dvh px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-9 w-48 rounded-xl bg-white/15" />
        <div className="h-14 w-full rounded-2xl bg-white/10" />
        <div className="flex gap-2">
          <div className="h-10 w-24 rounded-full bg-white/10" />
          <div className="h-10 w-28 rounded-full bg-white/10" />
          <div className="h-10 w-20 rounded-full bg-white/10" />
          <div className="h-10 w-28 rounded-full bg-white/10" />
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <div className="h-36 rounded-3xl border border-white/10 bg-white/10" />
            <div className="h-36 rounded-3xl border border-white/10 bg-white/5" />
            <div className="h-36 rounded-3xl border border-white/10 bg-white/5" />
          </div>
          <div className="h-[30rem] rounded-3xl bg-white/10 lg:col-span-5" />
        </div>
      </div>
    </div>
  );
}
