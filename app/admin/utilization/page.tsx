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
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          5.4 Utilization Report
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Room utilization
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Summarizes room usage from confirmed bookings and seeded class
          timetables against {report.operatingHoursPerDay} operating hours per
          day (08:00–22:00). Overlapping class and booking intervals are merged
          so hours are not double-counted.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <form
          action="/admin/utilization"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          method="get"
        >
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="util-from"
            >
              From date
            </label>
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              defaultValue={selectedFrom}
              id="util-from"
              name="from"
              required
              type="date"
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="util-to"
            >
              To date
            </label>
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              defaultValue={selectedTo}
              id="util-to"
              name="to"
              required
              type="date"
            />
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="util-block"
            >
              Block
            </label>
            <select
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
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
              className="min-h-11 w-full rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
              type="submit"
            >
              Apply filter
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-slate-500">Quick ranges:</span>
          <Link
            className="inline-flex min-h-9 items-center rounded-md border border-slate-300 bg-slate-50 px-3 font-semibold text-slate-800 hover:bg-slate-100"
            href={`/admin/utilization?from=${encodeURIComponent(last7From)}&to=${encodeURIComponent(today)}&block=${encodeURIComponent(selectedBlock)}`}
          >
            Last 7 days
          </Link>
          <Link
            className="inline-flex min-h-9 items-center rounded-md border border-slate-300 bg-slate-50 px-3 font-semibold text-slate-800 hover:bg-slate-100"
            href={`/admin/utilization?from=${encodeURIComponent(defaultFrom)}&to=${encodeURIComponent(defaultTo)}&block=${encodeURIComponent(selectedBlock)}`}
          >
            Next 7 days
          </Link>
          <Link
            className="inline-flex min-h-9 items-center rounded-md border border-slate-300 bg-slate-50 px-3 font-semibold text-slate-800 hover:bg-slate-100"
            href={`/admin/utilization?from=${encodeURIComponent(today)}&to=${encodeURIComponent(next30To)}&block=${encodeURIComponent(selectedBlock)}`}
          >
            Next 30 days
          </Link>
        </div>

        {filterWarning ? (
          <p
            className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Average utilization
          </p>
          <p className="mt-2 text-3xl font-bold text-sky-700">
            {report.averageUtilizationPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {report.dayCount} day{report.dayCount === 1 ? "" : "s"} ·{" "}
            {report.totalRooms} room{report.totalRooms === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Combined occupied
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-950">
            {report.totalCombinedOccupiedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Merged bookings + classes
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Confirmed bookings
          </p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">
            {report.totalBookedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {report.totalConfirmedBookings} reservation
            {report.totalConfirmedBookings === 1 ? "" : "s"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Seeded timetable
          </p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {report.totalTimetableHours}h
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Semester I snapshot
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Admin time blocks
          </p>
          <p className="mt-2 text-3xl font-bold text-amber-700">
            {report.totalAdminBlockedHours}h
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {report.totalAdminBlocks} block
            {report.totalAdminBlocks === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              Per-room breakdown ({report.from} to {report.to})
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Sorted by combined utilization percentage. Timetable figures are
              derived from the seeded Semester I schedule and do not represent
              live physical occupancy.
            </p>
          </div>
        </div>

        {report.rows.length === 0 ? (
          <p className="mt-5 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            No rooms found for the selected filter.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-3" scope="col">
                    Room
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3" scope="col">
                    Location
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3 text-right" scope="col">
                    Bookings
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3 text-right" scope="col">
                    Timetable
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3 text-right" scope="col">
                    Admin blocks
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3 text-right" scope="col">
                    Occupied
                  </th>
                  <th className="border-b border-slate-200 px-3 py-3" scope="col">
                    Utilization
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {report.rows.map((row) => (
                  <tr className="hover:bg-slate-50/70" key={row.roomId}>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Link
                          className="font-semibold text-sky-800 underline"
                          href={`/rooms/${encodeURIComponent(row.code)}`}
                        >
                          {row.code}
                        </Link>
                        {row.isBlocked ? (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
                            Blocked
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-slate-600">
                        {row.displayName}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{row.block}</p>
                      <p>{row.floorName ?? "Floor unavailable"}</p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      <p className="font-medium text-slate-900">
                        {row.bookedHours}h
                      </p>
                      <p className="text-xs text-slate-500">
                        {row.confirmedBookingsCount} booked
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {row.timetableHours}h
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-amber-800">
                      {row.adminBlockedHours}h
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-950">
                      {row.combinedOccupiedHours}h
                    </td>
                    <td className="w-40 px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-sky-600"
                            style={{
                              width: `${Math.min(100, row.utilizationPercent)}%`,
                            }}
                          />
                        </div>
                        <span className="w-12 text-right text-xs font-semibold tabular-nums text-slate-900">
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
