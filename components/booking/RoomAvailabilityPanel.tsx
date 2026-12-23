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
        const response = await fetch(
          `/api/bookings/availability?${params.toString()}`,
          {
            cache: "no-store",
          },
        );
        const payload = (await response.json()) as {
          bookings?: AvailabilitySlot[];
          timetables?: DayTimetableEntry[];
          error?: string;
        };

        if (!response.ok) {
          setError(
            payload.error ?? "Unable to load availability for that date.",
          );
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
    <section className="border-t border-white/10 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Booking availability
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Bookings require at least 1 day notice and run between 08:00 and
            22:00 with no slot length limit.
          </p>
        </div>
        {isBlocked ? (
          <span className="rounded-xl border border-rose-400/35 bg-rose-950/60 px-3.5 py-2 text-sm font-medium text-rose-200">
            {blockReason ? `Blocked: ${blockReason}` : "Room currently blocked"}
          </span>
        ) : !isBookable ? (
          <span className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-300">
            Not bookable
          </span>
        ) : isSignedIn ? (
          <Link
            className="fin-btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white"
            href={bookingTarget}
          >
            Book this room
          </Link>
        ) : (
          <Link
            className="fin-btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white"
            href={loginTarget}
          >
            Sign in to book
          </Link>
        )}
      </div>

      <div className="mt-5 max-w-xs">
        <label
          className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase"
          htmlFor="room-availability-date"
        >
          Check date
        </label>
        <input
          className="min-h-11 w-full rounded-xl border border-white/15 bg-[#12101c] px-3 text-base text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
          id="room-availability-date"
          min={minDate}
          onChange={(event) => handleDateChange(event.target.value)}
          type="date"
          value={date}
        />
      </div>

      {error ? (
        <p
          className="mt-4 rounded-xl border border-rose-400/35 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-4 rounded-2xl bg-white p-4 text-slate-950 shadow-lg sm:p-5">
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
