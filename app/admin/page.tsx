import Link from "next/link";
import { getAdminDashboardSummary } from "@/lib/admin/queries";

export default async function AdminPage() {
  const summaryResult = await getAdminDashboardSummary();
  const summary = summaryResult.data;

  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          5.0 Administer System
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          FCSIT Administration
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Maintain room directory details, block rooms or override bookings, and
          review room utilization across confirmed bookings and seeded class
          timetables.
        </p>
      </section>

      {summaryResult.error ? (
        <p
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {summaryResult.error}
        </p>
      ) : null}

      {summary ? (
        <section
          aria-label="System metrics"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Total rooms
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-950">
              {summary.totalRooms}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Bookable rooms
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {summary.bookableRooms}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Blocked rooms
            </p>
            <p className="mt-2 text-3xl font-bold text-rose-700">
              {summary.blockedRooms}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Upcoming bookings
            </p>
            <p className="mt-2 text-3xl font-bold text-sky-700">
              {summary.upcomingConfirmedBookings}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Active time blocks
            </p>
            <p className="mt-2 text-3xl font-bold text-amber-700">
              {summary.activeAdminBlocks}
            </p>
          </div>
        </section>
      ) : null}

      <section
        aria-label="Administration modules"
        className="grid gap-5 md:grid-cols-2"
      >
        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">
              Module 5.1
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">
              Room Management
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Add new rooms or update bilingual names, floor assignments, room
              types, capacities, facilities, and booking eligibility.
            </p>
          </div>
          <div className="mt-6">
            <Link
              className="inline-flex min-h-11 items-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
              href="/admin/rooms"
            >
              Manage rooms
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">
              Module 5.3
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">
              Bookings &amp; Room Blocking
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Block or unblock rooms with a reason, apply time-slot maintenance
              blocks with optional atomic override of conflicting bookings, and
              cancel any reservation.
            </p>
          </div>
          <div className="mt-6">
            <Link
              className="inline-flex min-h-11 items-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
              href="/admin/bookings"
            >
              Manage bookings &amp; blocks
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">
              Module 5.4
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">
              Utilization Report
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Inspect room usage across confirmed bookings and seeded class
              timetables over a custom date window against 08:00–22:00 operating
              hours.
            </p>
          </div>
          <div className="mt-6">
            <Link
              className="inline-flex min-h-11 items-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
              href="/admin/utilization"
            >
              View utilization report
            </Link>
          </div>
        </article>

        <article className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Module 5.2 · Deferred
            </p>
            <h2 className="mt-2 text-xl font-semibold text-slate-800">
              Floor Layouts, Navigation Graph &amp; QR Anchors
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Deferred until FCSIT floor-plan SVG assets and walkable graph
              coordinates are supplied for Sprint 2 navigation.
            </p>
          </div>
          <p className="mt-6 text-xs font-medium text-slate-500">
            Scheduled alongside Sprint 2 (3.0 Navigation).
          </p>
        </article>
      </section>
    </div>
  );
}
