"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { cancelBooking } from "@/app/(protected)/bookings/actions";
import type { UserBookingRecord } from "@/lib/booking/queries";
import {
  formatTimeDisplay,
  type CancelBookingState,
} from "@/lib/booking/validation";

type BookingListProps = {
  bookings: UserBookingRecord[];
  todayDate: string;
};

const initialCancelState: CancelBookingState = {};

function CancelBookingControl({ bookingId }: { bookingId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [state, formAction, pending] = useActionState(
    cancelBooking,
    initialCancelState,
  );

  if (state.cancelledId === bookingId) {
    return (
      <span className="text-xs font-medium text-slate-500">Cancelled</span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {!confirming ? (
        <button
          className="min-h-11 rounded-lg border border-rose-200 bg-rose-50 px-3.5 text-sm font-semibold text-rose-900 hover:bg-rose-100"
          onClick={() => setConfirming(true)}
          type="button"
        >
          Cancel booking
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <form action={formAction}>
            <input name="bookingId" type="hidden" value={bookingId} />
            <button
              className="min-h-11 rounded-lg bg-rose-700 px-3.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Cancelling..." : "Confirm cancel"}
            </button>
          </form>
          <button
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            disabled={pending}
            onClick={() => setConfirming(false)}
            type="button"
          >
            Keep
          </button>
        </div>
      )}
      {state.error ? (
        <p className="text-xs text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

function StatusBadge({ status }: { status: UserBookingRecord["status"] }) {
  const styles =
    status === "confirmed"
      ? "bg-emerald-50 text-emerald-800"
      : status === "admin_blocked"
        ? "bg-rose-100 text-rose-900"
        : "bg-slate-100 text-slate-700";

  const label =
    status === "confirmed"
      ? "Confirmed"
      : status === "admin_blocked"
        ? "Admin blocked"
        : "Cancelled";

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}
    >
      {label}
    </span>
  );
}

function BookingCard({
  booking,
  canCancel,
}: {
  booking: UserBookingRecord;
  canCancel: boolean;
}) {
  const roomCode = booking.room?.code ?? "Unknown room";
  const roomName =
    booking.room?.name_ms ?? booking.room?.name ?? booking.room?.name_en ?? "";

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {booking.room ? (
              <Link
                className="text-base font-bold text-slate-950 underline decoration-slate-300 hover:text-sky-800"
                href={`/rooms/${encodeURIComponent(booking.room.code)}`}
              >
                {roomCode}
              </Link>
            ) : (
              <span className="text-base font-bold text-slate-950">
                {roomCode}
              </span>
            )}
            <StatusBadge status={booking.status} />
          </div>
          {roomName ? (
            <p className="mt-1 text-sm text-slate-700">{roomName}</p>
          ) : null}
          {booking.room ? (
            <p className="mt-0.5 text-xs text-slate-500">
              {booking.room.block}
              {booking.room.floor?.name ? ` · ${booking.room.floor.name}` : ""}
            </p>
          ) : null}
          <p className="mt-2 text-sm font-medium text-slate-900">
            {booking.booking_date} · {formatTimeDisplay(booking.start_time)} –{" "}
            {formatTimeDisplay(booking.end_time)}
          </p>
          {booking.purpose ? (
            <p className="mt-1 text-sm text-slate-600">
              Purpose: {booking.purpose}
            </p>
          ) : null}
          {booking.room && booking.status === "confirmed" ? (
            <div className="mt-2.5">
              <Link
                className="text-sm font-semibold text-sky-800 underline"
                href={`/navigate?dest=${encodeURIComponent(booking.room.code)}`}
              >
                Navigate to room
              </Link>
            </div>
          ) : null}
        </div>
        {canCancel ? <CancelBookingControl bookingId={booking.id} /> : null}
      </div>
    </li>
  );
}

export function BookingList({ bookings, todayDate }: BookingListProps) {
  if (bookings.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-950">
          No bookings yet
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Reserve a room at least 1 day in advance during operating hours (08:00
          – 22:00).
        </p>
        <Link
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-700 px-5 text-sm font-semibold text-white hover:bg-sky-800"
          href="/bookings"
        >
          Book a room
        </Link>
      </div>
    );
  }

  const upcoming = bookings
    .filter(
      (booking) =>
        booking.status === "confirmed" && booking.booking_date >= todayDate,
    )
    .sort((a, b) =>
      a.booking_date === b.booking_date
        ? a.start_time.localeCompare(b.start_time)
        : a.booking_date.localeCompare(b.booking_date),
    );

  const pastOrCancelled = bookings.filter(
    (booking) =>
      booking.status !== "confirmed" || booking.booking_date < todayDate,
  );

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-slate-950">
          Upcoming bookings ({upcoming.length})
        </h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            You have no upcoming confirmed bookings.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {upcoming.map((booking) => (
              <BookingCard booking={booking} canCancel key={booking.id} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-slate-950">
          Past &amp; cancelled ({pastOrCancelled.length})
        </h2>
        {pastOrCancelled.length === 0 ? (
          <p className="mt-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            No past or cancelled bookings.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {pastOrCancelled.map((booking) => (
              <BookingCard
                booking={booking}
                canCancel={false}
                key={booking.id}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
