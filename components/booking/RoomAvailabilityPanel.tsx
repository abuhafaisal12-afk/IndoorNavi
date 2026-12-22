"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { SlotGrid } from "@/components/booking/SlotGrid";
import type {
  AvailabilitySlot,
  DayTimetableEntry,
} from "@/lib/booking/slots";

type RoomAvailabilityPanelProps = {
  roomId: string;
  roomCode: string;
  isBookable: boolean;
  isBlocked: boolean;
  blockReason: string | null;
  minDate: string;
  initialDate: string;
  initialBookings: AvailabilitySlot[];
  initialTimetables: DayTimetableEntry[];
  isSignedIn: boolean;
};

export function RoomAvailabilityPanel({
  roomId,
  roomCode,
  isBookable,
  isBlocked,
  blockReason,
  minDate,
  initialDate,
  initialBookings,
  initialTimetables,
  isSignedIn,
}: RoomAvailabilityPanelProps) {
  const [date, setDate] = useState(initialDate);
  const [bookings, setBookings] = useState<AvailabilitySlot[]>(initialBookings);
  const [timetables, setTimetables] =
    useState<DayTimetableEntry[]>(initialTimetables);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailability = useCallback(
    async (targetDate: string) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          roomCode,
          date: targetDate,
        });
        const response = await fetch(`/api/bookings/availability?${params.toString()}`, {
          cache: "no-store",
        });
        const payload = (await response.json()) as {
          bookings?: AvailabilitySlot[];
          timetables?: DayTimetableEntry[];
          error?: string;
        };

        if (!response.ok) {
          setError(payload.error ?? "Unable to load availability for that date.");
          return;
        }

        setBookings(payload.bookings ?? []);
        setTimetables(payload.timetables ?? []);
      } catch {
        setError("Unable to refresh availability right now.");
      } finally {
        setLoading(false);
      }
    },
    [roomCode],
  );

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (nextDate) {
      void fetchAvailability(nextDate);
    }
  };

  const handleRefresh = useCallback(() => {
    if (date) {
      void fetchAvailability(date);
    }
  }, [date, fetchAvailability]);

  const bookingTarget = `/bookings?room=${encodeURIComponent(roomCode)}&date=${encodeURIComponent(date)}`;
  const loginTarget = `/login?next=${encodeURIComponent(bookingTarget)}`;

  return (
    <section className="mt-8 border-t border-slate-200 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">
            Booking availability
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Bookings require at least 1 day notice and run between 08:00 and
            22:00 with no slot length limit.
          </p>
        </div>
        {isBlocked ? (
          <span className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-900">
            {blockReason ? `Blocked: ${blockReason}` : "Room currently blocked"}
          </span>
        ) : !isBookable ? (
          <span className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
            Not bookable
          </span>
        ) : isSignedIn ? (
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
            href={bookingTarget}
          >
            Book this room
          </Link>
        ) : (
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
            href={loginTarget}
          >
            Sign in to book
          </Link>
        )}
      </div>

      <div className="mt-5 max-w-xs">
        <label
          className="mb-1.5 block text-sm font-medium text-slate-700"
          htmlFor="room-availability-date"
        >
          Check date
        </label>
        <input
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
          id="room-availability-date"
          min={minDate}
          onChange={(event) => handleDateChange(event.target.value)}
          type="date"
          value={date}
        />
      </div>

      {error ? (
        <p
          className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-4">
        <SlotGrid
          bookings={bookings}
          date={date}
          loading={loading}
          onRefresh={handleRefresh}
          roomId={roomId}
          timetables={timetables}
        />
      </div>
    </section>
  );
}
