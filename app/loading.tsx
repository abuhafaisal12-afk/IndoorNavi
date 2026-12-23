export default function RootLoading() {
  return (
    <div className="fin-ambient-bg flex min-h-dvh items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-violet-400/30 border-t-violet-400" />
        <p className="text-xs font-medium tracking-wider text-slate-300 uppercase">
          Loading FIN…
        </p>
      </div>
    </div>
  );
}
