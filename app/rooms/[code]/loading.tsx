export default function RoomDetailLoading() {
  return (
    <div className="fin-ambient-bg min-h-dvh px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-5xl animate-pulse space-y-6">
        <div className="h-5 w-36 rounded-lg bg-white/10" />
        <div className="space-y-6 rounded-3xl border border-white/10 bg-[#171422]/90 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <div className="h-24 w-32 rounded-xl bg-white/10" />
            <div className="space-y-2">
              <div className="h-4 w-32 rounded bg-white/10" />
              <div className="h-8 w-28 rounded bg-white/15" />
              <div className="h-4 w-56 rounded bg-white/10" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-20 rounded-2xl bg-white/5" />
            <div className="h-20 rounded-2xl bg-white/5" />
            <div className="h-20 rounded-2xl bg-white/5" />
          </div>
          <div className="h-72 rounded-2xl bg-white/10" />
        </div>
      </div>
    </div>
  );
}
