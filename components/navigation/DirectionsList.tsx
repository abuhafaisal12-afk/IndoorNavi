import type { ComputedRoute, DirectionStep } from "@/lib/routing/engine";

function stepBadge(kind: DirectionStep["kind"]) {
  switch (kind) {
    case "start":
      return {
        label: "Start",
        classes: "bg-sky-500/20 text-sky-200 border border-sky-400/30",
      };
    case "stairs":
      return {
        label: "Stairs",
        classes: "bg-amber-500/20 text-amber-200 border border-amber-400/30",
      };
    case "lift":
      return {
        label: "Lift",
        classes: "bg-indigo-500/20 text-indigo-200 border border-indigo-400/30",
      };
    case "bridge":
      return {
        label: "Bridge",
        classes: "bg-violet-500/25 text-violet-200 border border-violet-400/35",
      };
    case "arrive":
      return {
        label: "Arrive",
        classes: "bg-emerald-500/20 text-emerald-200 border border-emerald-400/30",
      };
    default:
      return {
        label: "Walk",
        classes: "bg-white/10 text-slate-200 border border-white/15",
      };
  }
}

type DirectionsListProps = {
  route: ComputedRoute;
};

export function DirectionsList({ route }: DirectionsListProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Estimated time
          </p>
          <p className="mt-1 text-xl font-bold text-white">
            {route.estimatedLabel}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Distance
          </p>
          <p className="mt-1 text-xl font-bold text-white">
            ~{route.totalDistanceMeters} m
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Floors
          </p>
          <p className="mt-1 text-sm font-semibold text-violet-200">
            {route.floorsTraversed
              .map((floor) => `${floor.block} · ${floor.name}`)
              .join(" → ")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {route.usesLift ? (
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-200">
            Uses lift
          </span>
        ) : null}
        {route.usesStairs ? (
          <span className="rounded-full border border-amber-400/30 bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200">
            Uses stairs
          </span>
        ) : null}
        {route.crossesBridge ? (
          <span className="rounded-full border border-violet-400/35 bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-200">
            Crosses inter-block bridge
          </span>
        ) : null}
      </div>

      <ol className="space-y-3">
        {route.steps.map((step, index) => {
          const badge = stepBadge(step.kind);
          return (
            <li
              className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#110e1c] p-4"
              key={step.id}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-bold text-white shadow-sm">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                  >
                    {badge.label}
                  </span>
                  <span className="text-xs text-slate-400">
                    {step.block} · {step.floorName}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-100">
                  {step.instruction}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
