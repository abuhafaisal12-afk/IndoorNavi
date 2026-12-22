import type { ComputedRoute, DirectionStep } from "@/lib/routing/engine";

function stepBadge(kind: DirectionStep["kind"]) {
  switch (kind) {
    case "start":
      return {
        label: "Start",
        classes: "bg-sky-100 text-sky-900",
      };
    case "stairs":
      return {
        label: "Stairs",
        classes: "bg-amber-100 text-amber-950",
      };
    case "lift":
      return {
        label: "Lift",
        classes: "bg-indigo-100 text-indigo-950",
      };
    case "bridge":
      return {
        label: "Bridge",
        classes: "bg-violet-100 text-violet-950",
      };
    case "arrive":
      return {
        label: "Arrive",
        classes: "bg-emerald-100 text-emerald-950",
      };
    default:
      return {
        label: "Walk",
        classes: "bg-slate-100 text-slate-700",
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
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Estimated time
          </p>
          <p className="mt-1 text-xl font-bold text-slate-950">
            {route.estimatedLabel}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Distance
          </p>
          <p className="mt-1 text-xl font-bold text-slate-950">
            ~{route.totalDistanceMeters} m
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Floors
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {route.floorsTraversed
              .map((floor) => `${floor.block} · ${floor.name}`)
              .join(" → ")}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {route.usesLift ? (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
            Uses lift
          </span>
        ) : null}
        {route.usesStairs ? (
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            Uses stairs
          </span>
        ) : null}
        {route.crossesBridge ? (
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-900">
            Crosses inter-block bridge
          </span>
        ) : null}
      </div>

      <ol className="space-y-3">
        {route.steps.map((step, index) => {
          const badge = stepBadge(step.kind);
          return (
            <li
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
              key={step.id}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                  >
                    {badge.label}
                  </span>
                  <span className="text-xs text-slate-500">
                    {step.block} · {step.floorName}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-slate-900">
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
