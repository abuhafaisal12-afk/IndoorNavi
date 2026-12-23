"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { cancelBooking } from "@/app/(protected)/bookings/actions";
import { RoomTypeThumbnail } from "@/components/rooms/RoomTypeThumbnail";
import type { UserBookingRecord } from "@/lib/booking/queries";
import {
  partitionUserBookings,
  type BookingTabId,
} from "@/lib/booking/tabs";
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
      <span className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-700">
        Cancelled
      </span>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {!confirming ? (
        <button
          className="min-h-10 rounded-xl border border-rose-300 bg-rose-100/90 px-4 text-xs font-semibold text-rose-900 hover:bg-rose-200"
          onClick={() => setConfirming(true)}
          type="button"
        >
          Cancel
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <form action={formAction}>
            <input name="bookingId" type="hidden" value={bookingId} />
            <button
              className="min-h-10 rounded-xl bg-rose-700 px-3.5 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Cancelling..." : "Confirm cancel"}
            </button>
          </form>
          <button
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
      ? "bg-emerald-200 text-emerald-950"
      : status === "admin_blocked"
        ? "bg-rose-200 text-rose-950"
        : "bg-slate-300 text-slate-800";

  const label =
    status === "confirmed"
      ? "Confirmed"
      : status === "admin_blocked"
        ? "Admin blocked"
        : "Cancelled";

  return (
    <span
      className={`inline-flex min-h-10 items-center rounded-xl px-3.5 text-xs font-semibold ${styles}`}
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
    <li className="rounded-3xl border border-white/30 bg-[#cfc9dc] p-4 text-slate-950 shadow-xl sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <RoomTypeThumbnail
            block={booking.room?.block ?? "FCSIT"}
            code={roomCode}
            roomType="Room"
            size="sm"
          />
          <div className="min-w-0 flex-1">
            {booking.room ? (
              <Link
                className="text-xl font-bold text-violet-800 hover:underline"
                href={`/rooms/${encodeURIComponent(booking.room.code)}`}
              >
                {roomCode}
              </Link>
            ) : (
              <span className="text-xl font-bold text-slate-950">
                {roomCode}
              </span>
            )}
            {roomName ? (
              <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
                {roomName}
              </p>
            ) : null}
            {booking.room ? (
              <p className="text-xs text-slate-700">
                {booking.room.block}
                {booking.room.floor?.name
                  ? ` · ${booking.room.floor.name}`
                  : ""}
              </p>
            ) : null}
            <p className="mt-1.5 text-sm font-semibold text-slate-900">
              {booking.booking_date} · {formatTimeDisplay(booking.start_time)} –{" "}
              {formatTimeDisplay(booking.end_time)}
            </p>
            {booking.purpose ? (
              <p className="mt-0.5 text-xs text-slate-700">
                Purpose: {booking.purpose}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          <StatusBadge status={booking.status} />
          {booking.room && booking.status === "confirmed" ? (
            <Link
              className="inline-flex min-h-10 items-center rounded-xl bg-slate-900/80 px-4 text-xs font-semibold text-white hover:bg-slate-900"
              href={`/navigate?dest=${encodeURIComponent(booking.room.code)}`}
            >
              Navigate
            </Link>
          ) : null}
          {canCancel ? <CancelBookingControl bookingId={booking.id} /> : null}
        </div>
      </div>
    </li>
  );
}

export function BookingList({ bookings, todayDate }: BookingListProps) {
  const [activeTab, setActiveTab] = useState<BookingTabId>("upcoming");

  const partitioned = useMemo(
    () => partitionUserBookings(bookings, todayDate),
    [bookings, todayDate],
  );

  if (bookings.length === 0) {
    return (
      <div className="rounded-3xl border border-white/12 bg-[#171422]/90 p-8 text-center shadow-xl">
        <h2 className="text-lg font-semibold text-white">No bookings yet</h2>
        <p className="mt-2 text-sm text-slate-300">
          Reserve a room at least 1 day in advance during operating hours (08:00
          – 22:00).
        </p>
        <Link
          className="fin-btn-primary mt-5 inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
          href="/bookings"
        >
          Book a room
        </Link>
      </div>
    );
  }

  const tabs: Array<{ id: BookingTabId; label: string; count: number }> = [
    { id: "upcoming", label: "Upcoming", count: partitioned.upcoming.length },
    { id: "history", label: "History", count: partitioned.history.length },
    {
      id: "cancelled",
      label: "Cancelled",
      count: partitioned.cancelled.length,
    },
  ];

  const activeItems =
    activeTab === "upcoming"
      ? partitioned.upcoming
      : activeTab === "history"
        ? partitioned.history
        : partitioned.cancelled;

  return (
    <div className="space-y-6">
      <div
        aria-label="Filter bookings by status"
        className="flex flex-wrap gap-2"
        role="tablist"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              aria-selected={isActive}
              className={
                isActive
                  ? "min-h-10 rounded-full bg-white/85 px-5 text-xs font-bold text-violet-900 shadow-sm"
                  : "min-h-10 rounded-full border border-white/15 bg-white/5 px-5 text-xs font-medium text-slate-200 hover:bg-white/10"
              }
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              role="tab"
              type="button"
            >
              {tab.label} · {tab.count}
            </button>
          );
        })}
      </div>

      {activeItems.length === 0 ? (
        <p className="rounded-2xl border border-white/12 bg-[#171422]/85 px-5 py-6 text-center text-sm text-slate-300">
          No bookings in this tab.
        </p>
      ) : (
        <ul className="space-y-4">
          {activeItems.map((booking) => (
            <BookingCard
              booking={booking}
              canCancel={activeTab === "upcoming"}
              key={booking.id}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
