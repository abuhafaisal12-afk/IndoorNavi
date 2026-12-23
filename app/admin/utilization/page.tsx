import Link from "next/link";
import { getUtilizationReport } from "@/lib/admin/queries";
import {
  MAX_UTILIZATION_RANGE_DAYS,
  utilizationFilterSchema,
} from "@/lib/admin/validation";
import {
  addDaysToDateString,
  getCampusDateString,
} from "@/lib/booking/validation";

type AdminUtilizationPageProps = {
  searchParams: Promise<{ from?: string; to?: string; block?: string }>;
};

export default async function AdminUtilizationPage({
  searchParams,
}: AdminUtilizationPageProps) {
  const query = await searchParams;
  const today = getCampusDateString();
  const defaultFrom = today;
  const defaultTo = addDaysToDateString(today, 6);

  let selectedFrom = defaultFrom;
  let selectedTo = defaultTo;
  let selectedBlock = "all";
  let filterWarning: string | null = null;

  if (query.from || query.to || query.block) {
    const candidateFrom = query.from ?? defaultFrom;
    const candidateTo = query.to ?? defaultTo;
    const parsed = utilizationFilterSchema.safeParse({
      from: candidateFrom,
      to: candidateTo,
      block: query.block,
    });

    if (parsed.success) {
      selectedFrom = parsed.data.from;
      selectedTo = parsed.data.to;
      selectedBlock = parsed.data.block || "all";
    } else {
      filterWarning =
        parsed.error.issues[0]?.message ??
        `Invalid date range. Showing default 7-day window instead (max ${MAX_UTILIZATION_RANGE_DAYS} days).`;
    }
  }

  const result = await getUtilizationReport({
    from: selectedFrom,
    to: selectedTo,
    block: selectedBlock,
  });

  if (result.error || !result.data) {
    throw new Error(result.error ?? "Unable to load utilization report.");
  }

  const { report, blocks } = result.data;
  const last7From = addDaysToDateString(today, -6);
  const next30To = addDaysToDateString(today, 29);

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
          5.4 Utilization Report
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
          Room utilization
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">
          Summarizes room usage from confirmed bookings and seeded class
          timetables against {report.operatingHoursPerDay} operating hours per
          day (08:00–22:00). Overlapping class and booking intervals are merged
          so hours are not double-counted.
        </p>
      </section>

      <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
        <form
          action="/admin/utilization"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          method="get"
        >
          <div>
            <label
              className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
              htmlFor="util-from"
            >
              From date
            </label>
            <input
              className="min-h-11 w-full rounded-xl border border-white/15 bg-[#100d19] px-3 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
              defaultValue={selectedFrom}
              id="util-from"
              name="from"
              required
              type="date"
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
              htmlFor="util-to"
            >
              To date
            </label>
            <input
              className="min-h-11 w-full rounded-xl border border-white/15 bg-[#100d19] px-3 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
              defaultValue={selectedTo}
              id="util-to"
              name="to"
              required
              type="date"
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
              htmlFor="util-block"
            >
              Block
            </label>
            <select
              className="min-h-11 w-full rounded-xl border border-white/15 bg-[#100d19] px-3 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
              defaultValue={selectedBlock}
              id="util-block"
              name="block"
            >
              <option value="all">All blocks</option>
              {blocks.map((block) => (
                <option key={block} value={block}>
                  {block}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              className="fin-btn-primary min-h-11 w-full rounded-xl px-4 text-sm font-semibold text-white"
              type="submit"
            >
              Apply filter
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-slate-400">Quick ranges:</span>
          <Link
            className="inline-flex min-h-9 items-center rounded-full border border-white/15 bg-white/5 px-3.5 font-semibold text-slate-200 hover:bg-white/10"
            href={`/admin/utilization?from=${encodeURIComponent(last7From)}&to=${encodeURIComponent(today)}&block=${encodeURIComponent(selectedBlock)}`}
          >
            Last 7 days
          </Link>
          <Link
            className="inline-flex min-h-9 items-center rounded-full border border-white/15 bg-white/5 px-3.5 font-semibold text-slate-200 hover:bg-white/10"
            href={`/admin/utilization?from=${encodeURIComponent(defaultFrom)}&to=${encodeURIComponent(defaultTo)}&block=${encodeURIComponent(selectedBlock)}`}
          >
            Next 7 days
          </Link>
          <Link
            className="inline-flex min-h-9 items-center rounded-full border border-white/15 bg-white/5 px-3.5 font-semibold text-slate-200 hover:bg-white/10"
            href={`/admin/utilization?from=${encodeURIComponent(today)}&to=${encodeURIComponent(next30To)}&block=${encodeURIComponent(selectedBlock)}`}
          >
            Next 30 days
          </Link>
        </div>

        {filterWarning ? (
          <p
            className="mt-4 rounded-xl border border-amber-400/35 bg-amber-950/50 px-4 py-3 text-sm text-amber-100"
            role="alert"
          >
            {filterWarning}
          </p>
        ) : null}
      </section>

      <section
        aria-label="Utilization summary"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Average utilization
          </p>
          <p className="mt-2 text-3xl font-bold text-violet-300">
            {report.averageUtilizationPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {report.dayCount} day{report.dayCount === 1 ? "" : "s"} ·{" "}
            {report.totalRooms} room{report.totalRooms === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Combined occupied
          </p>
          <p className="mt-2 text-3xl font-bold text-white">
            {report.totalCombinedOccupiedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Merged bookings + classes
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Confirmed bookings
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-400">
            {report.totalBookedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {report.totalConfirmedBookings} reservation
            {report.totalConfirmedBookings === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Seeded timetable
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-200">
            {report.totalTimetableHours}h
          </p>
          <p className="mt-1 text-xs text-slate-400">Semester I snapshot</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#151221]/95 p-5 shadow-lg">
          <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Admin time blocks
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-300">
            {report.totalAdminBlockedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {report.totalAdminBlocks} block
            {report.totalAdminBlocks === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Per-room breakdown ({report.from} to {report.to})
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Sorted by combined utilization percentage. Timetable figures are
            derived from the seeded Semester I schedule and do not represent
            live physical occupancy.
          </p>
        </div>

        {report.rows.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-center text-sm text-slate-300">
            No rooms found for the selected filter.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
              <thead className="bg-white/5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
                <tr>
                  <th className="border-b border-white/10 px-3 py-3" scope="col">
                    Room
                  </th>
                  <th className="border-b border-white/10 px-3 py-3" scope="col">
                    Location
                  </th>
                  <th
                    className="border-b border-white/10 px-3 py-3 text-right"
                    scope="col"
                  >
                    Bookings
                  </th>
                  <th
                    className="border-b border-white/10 px-3 py-3 text-right"
                    scope="col"
                  >
                    Timetable
                  </th>
                  <th
                    className="border-b border-white/10 px-3 py-3 text-right"
                    scope="col"
                  >
                    Admin blocks
                  </th>
                  <th
                    className="border-b border-white/10 px-3 py-3 text-right"
                    scope="col"
                  >
                    Occupied
                  </th>
                  <th className="border-b border-white/10 px-3 py-3" scope="col">
                    Utilization
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-slate-200">
                {report.rows.map((row) => (
                  <tr className="hover:bg-white/5" key={row.roomId}>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          className="font-semibold text-violet-300 underline underline-offset-2 hover:text-white"
                          href={`/rooms/${encodeURIComponent(row.code)}`}
                        >
                          {row.code}
                        </Link>
                        {row.isBlocked ? (
                          <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-200">
                            Blocked
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-slate-400">
                        {row.displayName}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-400">
                      <p className="font-medium text-slate-200">{row.block}</p>
                      <p>{row.floorName ?? "Floor unavailable"}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      <p className="font-medium text-white">
                        {row.bookedHours}h
                      </p>
                      <p className="text-xs text-slate-400">
                        {row.confirmedBookingsCount} booked
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {row.timetableHours}h
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-amber-300">
                      {row.adminBlockedHours}h
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-white">
                      {row.combinedOccupiedHours}h
                    </td>
                    <td className="w-40 px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-400"
                            style={{
                              width: `${Math.min(100, row.utilizationPercent)}%`,
                            }}
                          />
                        </div>
                        <span className="w-12 text-right text-xs font-semibold tabular-nums text-white">
                          {row.utilizationPercent}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
