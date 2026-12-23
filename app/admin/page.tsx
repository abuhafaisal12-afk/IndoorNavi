import Link from "next/link";
import {
  getAdminDashboardSummary,
  getAdminRecentActivity,
  getUtilizationReport,
} from "@/lib/admin/queries";
import {
  addDaysToDateString,
  formatTimeDisplay,
  getCampusDateString,
} from "@/lib/booking/validation";

type AdminPageProps = {
  searchParams: Promise<{ range?: string | string[] }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const rawRange = Array.isArray(params.range) ? params.range[0] : params.range;
  const rangeMode = rawRange === "next7" ? "next7" : "last7";

  const today = getCampusDateString();
  const from =
    rangeMode === "next7" ? today : addDaysToDateString(today, -6);
  const to =
    rangeMode === "next7" ? addDaysToDateString(today, 6) : today;

  const [summaryResult, utilizationResult, activityResult] = await Promise.all([
    getAdminDashboardSummary(),
    getUtilizationReport({ from, to }),
    getAdminRecentActivity(6),
  ]);

  const summary = summaryResult.data;
  const report = utilizationResult.data?.report ?? null;
  const dailySeries = utilizationResult.data?.dailySeries ?? [];
  const activity = activityResult.data;

  const maxDailyPercent = Math.max(
    10,
    ...dailySeries.map((point) => point.utilizationPercent),
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Admin overview
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Monitor rooms, bookings and faculty space.
          </p>
        </div>

        <div
          aria-label="Overview timeframe"
          className="inline-flex rounded-full border border-white/15 bg-[#171422] p-1 text-xs font-semibold"
          role="group"
        >
          <Link
            className={
              rangeMode === "last7"
                ? "fin-btn-primary rounded-full px-4 py-1.5 text-white"
                : "rounded-full px-4 py-1.5 text-slate-300 hover:text-white"
            }
            href="/admin?range=last7"
          >
            Last 7 days
          </Link>
          <Link
            className={
              rangeMode === "next7"
                ? "fin-btn-primary rounded-full px-4 py-1.5 text-white"
                : "rounded-full px-4 py-1.5 text-slate-300 hover:text-white"
            }
            href="/admin?range=next7"
          >
            Next 7 days
          </Link>
        </div>
      </header>

      {summaryResult.error ? (
        <p
          className="rounded-2xl border border-rose-400/35 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
          role="alert"
        >
          {summaryResult.error}
        </p>
      ) : null}

      {/* 4 KPI cards matching Figma p.5 */}
      {summary ? (
        <section
          aria-label="System metrics"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              Total rooms
            </p>
            <p className="mt-2.5 text-3xl font-bold text-white">
              {summary.totalRooms}
            </p>
            <p className="mt-1.5 text-xs font-medium text-emerald-400">
              Blok A &amp; Blok B directory
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              Upcoming bookings
            </p>
            <p className="mt-2.5 text-3xl font-bold text-white">
              {summary.upcomingConfirmedBookings}
            </p>
            <p className="mt-1.5 text-xs font-medium text-violet-300">
              {summary.activeAdminBlocks} active time block
              {summary.activeAdminBlocks === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              Occupancy rate
            </p>
            <p className="mt-2.5 text-3xl font-bold text-white">
              {report ? `${report.averageUtilizationPercent}%` : "—"}
            </p>
            <p className="mt-1.5 text-xs font-medium text-emerald-400">
              Bookings + classes ({rangeMode === "last7" ? "Last 7d" : "Next 7d"})
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase">
              Bookable rooms
            </p>
            <p className="mt-2.5 text-3xl font-bold text-white">
              {summary.bookableRooms}
            </p>
            <p className="mt-1.5 text-xs font-medium text-emerald-400">
              {summary.blockedRooms} currently blocked
            </p>
          </div>
        </section>
      ) : null}

      {/* Main 2-column row: 7-day Room Utilization bar chart + Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-xl lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.14em] text-slate-300 uppercase">
                Room utilization
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Daily combined occupancy ({from} to {to})
              </p>
            </div>
            <Link
              className="text-xs font-semibold text-violet-300 underline underline-offset-4 hover:text-white"
              href={`/admin/utilization?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`}
            >
              Full report →
            </Link>
          </div>

          {dailySeries.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-400">
              No utilization data available for this window.
            </p>
          ) : (
            <div className="mt-8 grid grid-cols-7 items-end gap-3 sm:gap-5">
              {dailySeries.map((point) => {
                const barHeightPercent = Math.max(
                  10,
                  Math.round((point.utilizationPercent / maxDailyPercent) * 100),
                );
                return (
                  <div
                    className="flex flex-col items-center gap-2.5"
                    key={point.date}
                    title={`${point.date}: ${point.utilizationPercent}% (${point.occupiedHours}h / ${point.availableHours}h)`}
                  >
                    <span className="text-[10px] font-semibold tabular-nums text-slate-400">
                      {point.utilizationPercent}%
                    </span>
                    <div className="flex h-44 w-7 items-end overflow-hidden rounded-xl bg-white/5 p-0.5 sm:w-9">
                      <div
                        className="w-full rounded-lg bg-gradient-to-t from-violet-700 via-violet-500 to-purple-400 shadow-[0_0_18px_rgba(139,92,246,0.45)] transition-all"
                        style={{ height: `${barHeightPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-300">
                      {point.dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-xl lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-[0.14em] text-slate-300 uppercase">
              Recent activity
            </p>
            <Link
              className="text-xs font-semibold text-violet-300 underline underline-offset-4 hover:text-white"
              href="/admin/bookings"
            >
              Manage →
            </Link>
          </div>

          {activity && activity.blockedRooms.length > 0 ? (
            <div className="mt-4 rounded-2xl border border-rose-400/25 bg-rose-950/35 p-3.5">
              <p className="text-[11px] font-semibold tracking-wider text-rose-200 uppercase">
                Active room blocks ({activity.blockedRooms.length})
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-rose-100">
                {activity.blockedRooms.map((room) => (
                  <li className="flex items-start gap-2" key={room.id}>
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400"
                    />
                    <span>
                      <span className="font-semibold">{room.code}</span>
                      {room.block_reason ? ` — ${room.block_reason}` : " (Blocked)"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-4">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Recent bookings &amp; time blocks
            </p>
            {!activity || activity.recentBookings.length === 0 ? (
              <p className="mt-3 text-sm text-slate-400">
                No recent booking activity recorded yet.
              </p>
            ) : (
              <ul className="mt-3 space-y-3.5">
                {activity.recentBookings.map((item) => {
                  const dotColor =
                    item.status === "admin_blocked"
                      ? "bg-amber-400"
                      : item.status === "cancelled"
                        ? "bg-slate-400"
                        : "bg-violet-400";
                  const label =
                    item.status === "admin_blocked"
                      ? `Admin block · ${item.room_code}`
                      : item.status === "cancelled"
                        ? `Cancelled · ${item.room_code}`
                        : `New booking · ${item.room_code}`;

                  return (
                    <li className="flex items-start gap-3" key={item.id}>
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dotColor}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-white">
                          {label}
                        </p>
                        <p className="text-xs text-slate-400">
                          {item.booking_date} ·{" "}
                          {formatTimeDisplay(item.start_time)} –{" "}
                          {formatTimeDisplay(item.end_time)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Quick access to all Admin modules */}
      <section
        aria-label="Administration modules"
        className="grid gap-4 md:grid-cols-2"
      >
        <article className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-lg">
          <div>
            <p className="text-xs font-semibold tracking-widest text-violet-300 uppercase">
              Module 5.1
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-white">
              Room Management
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-300">
              Add confirmed rooms or update bilingual names, floor assignments,
              room types, capacities, facilities, and booking eligibility.
            </p>
          </div>
          <div className="mt-5">
            <Link
              className="fin-btn-primary inline-flex min-h-10 items-center rounded-xl px-4 text-xs font-semibold text-white"
              href="/admin/rooms"
            >
              Manage rooms
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-lg">
          <div>
            <p className="text-xs font-semibold tracking-widest text-violet-300 uppercase">
              Module 5.3
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-white">
              Bookings &amp; Room Blocking
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-300">
              Block or unblock rooms with a reason, apply time-slot maintenance
              blocks with atomic conflict override, or cancel any reservation.
            </p>
          </div>
          <div className="mt-5">
            <Link
              className="fin-btn-primary inline-flex min-h-10 items-center rounded-xl px-4 text-xs font-semibold text-white"
              href="/admin/bookings"
            >
              Manage bookings &amp; blocks
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-lg">
          <div>
            <p className="text-xs font-semibold tracking-widest text-violet-300 uppercase">
              Module 5.4
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-white">
              Utilization Report
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-300">
              Inspect per-room booking hours, seeded Semester I class hours, and
              admin maintenance blocks across any date range.
            </p>
          </div>
          <div className="mt-5">
            <Link
              className="fin-btn-primary inline-flex min-h-10 items-center rounded-xl px-4 text-xs font-semibold text-white"
              href="/admin/utilization"
            >
              View utilization report
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-3xl border border-dashed border-white/15 bg-[#120f1c]/80 p-6">
          <div>
            <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase">
              Module 5.2
            </p>
            <h2 className="mt-1.5 text-lg font-semibold text-slate-200">
              Floor Layouts &amp; Navigation Graph
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-slate-400">
              Deferred until FCSIT floor-plan SVG assets and walkable graph
              coordinates are supplied for 2D map overlays.
            </p>
          </div>
          <p className="mt-5 text-xs font-medium text-slate-500">
            Awaiting floor-plan SVG assets
          </p>
        </article>
      </section>
    </div>
  );
}
