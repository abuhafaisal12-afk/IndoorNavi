"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { createBooking } from "@/app/(protected)/bookings/actions";
import { SlotGrid } from "@/components/booking/SlotGrid";
import type { BookableRoomOption } from "@/lib/booking/queries";
import {
  hasBookingConflict,
  type AvailabilitySlot,
  type DayTimetableEntry,
} from "@/lib/booking/slots";
import type { BookingFormState } from "@/lib/booking/validation";

type BookingWorkbenchProps = {
  rooms: BookableRoomOption[];
  minDate: string;
  initialRoomCode: string;
  initialDate: string;
  initialBookings: AvailabilitySlot[];
  initialTimetables: DayTimetableEntry[];
};

const initialState: BookingFormState = {};

export function BookingWorkbench({
  rooms,
  minDate,
  initialRoomCode,
  initialDate,
  initialBookings,
  initialTimetables,
}: BookingWorkbenchProps) {
  const [selectedRoomCode, setSelectedRoomCode] = useState(initialRoomCode);
  const [bookingDate, setBookingDate] = useState(initialDate);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [purpose, setPurpose] = useState("");
  const [bookings, setBookings] = useState<AvailabilitySlot[]>(initialBookings);
  const [timetables, setTimetables] =
    useState<DayTimetableEntry[]>(initialTimetables);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);

  const [state, formAction, pending] = useActionState(
    createBooking,
    initialState,
  );

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.code === selectedRoomCode) ?? rooms[0] ?? null,
    [rooms, selectedRoomCode],
  );

  const roomsByBlock = useMemo(() => {
    const groups = new Map<string, BookableRoomOption[]>();
    for (const room of rooms) {
      const list = groups.get(room.block) ?? [];
      list.push(room);
      groups.set(room.block, list);
    }
    return [...groups.entries()];
  }, [rooms]);

  const fetchAvailability = useCallback(
    async (roomCode: string, date: string) => {
      if (!roomCode || !date) {
        return;
      }

      setLoadingSlots(true);
      setSlotsError(null);
      try {
        const params = new URLSearchParams({ roomCode, date });
        const response = await fetch(
          `/api/bookings/availability?${params.toString()}`,
          { cache: "no-store" },
        );
        const payload = (await response.json()) as {
          bookings?: AvailabilitySlot[];
          timetables?: DayTimetableEntry[];
          error?: string;
        };

        if (!response.ok) {
          setSlotsError(
            payload.error ?? "Unable to load room availability for that date.",
          );
          return;
        }

        setBookings(payload.bookings ?? []);
        setTimetables(payload.timetables ?? []);
      } catch {
        setSlotsError("Unable to refresh availability right now.");
      } finally {
        setLoadingSlots(false);
      }
    },
    [],
  );

  const handleRoomChange = (nextCode: string) => {
    setSelectedRoomCode(nextCode);
    void fetchAvailability(nextCode, bookingDate);
  };

  const handleDateChange = (nextDate: string) => {
    setBookingDate(nextDate);
    if (nextDate && selectedRoom) {
      void fetchAvailability(selectedRoom.code, nextDate);
    }
  };

  const handleRefresh = useCallback(() => {
    if (selectedRoom && bookingDate) {
      void fetchAvailability(selectedRoom.code, bookingDate);
    }
  }, [selectedRoom, bookingDate, fetchAvailability]);

  const confirmedBookingId = state.booking?.id;
  const confirmedRoomCode = state.booking?.roomCode;
  const confirmedBookingDate = state.booking?.bookingDate;

  useEffect(() => {
    if (!confirmedBookingId || !confirmedRoomCode || !confirmedBookingDate) {
      return;
    }

    let cancelled = false;
    const params = new URLSearchParams({
      roomCode: confirmedRoomCode,
      date: confirmedBookingDate,
    });

    fetch(`/api/bookings/availability?${params.toString()}`, {
      cache: "no-store",
    })
      .then((response) =>
        response.ok
          ? (response.json() as Promise<{
              bookings?: AvailabilitySlot[];
              timetables?: DayTimetableEntry[];
            }>)
          : null,
      )
      .then((payload) => {
        if (!cancelled && payload) {
          setBookings(payload.bookings ?? []);
          setTimetables(payload.timetables ?? []);
        }
      })
      .catch(() => {
        // Ignore background refresh failures; user can retry or switch dates.
      });

    return () => {
      cancelled = true;
    };
  }, [confirmedBookingId, confirmedRoomCode, confirmedBookingDate]);

  const conflictDetected = hasBookingConflict(startTime, endTime, bookings);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
        <h2 className="text-xl font-semibold text-slate-950">
          Make a booking
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Operating hours are 08:00 – 22:00 with at least 1 day lead time and no
          slot length limit.
        </p>

        {state.booking ? (
          <div
            className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
            role="status"
          >
            <p className="font-semibold">Booking confirmed</p>
            <p className="mt-1">
              {state.booking.roomCode} ({state.booking.roomName}) on{" "}
              <span className="font-medium">{state.booking.bookingDate}</span>,{" "}
              <span className="font-medium">
                {state.booking.startTime} – {state.booking.endTime}
              </span>
              .
            </p>
            {state.booking.purpose ? (
              <p className="mt-1 text-emerald-900">
                Purpose: {state.booking.purpose}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-3">
              <Link
                className="font-semibold text-emerald-900 underline"
                href={`/navigate?dest=${encodeURIComponent(state.booking.roomCode)}`}
              >
                Navigate to room
              </Link>
              <Link
                className="font-semibold text-emerald-900 underline"
                href="/bookings/history"
              >
                View booking history
              </Link>
              <Link
                className="font-semibold text-emerald-900 underline"
                href={`/rooms/${encodeURIComponent(state.booking.roomCode)}`}
              >
                View room details
              </Link>
            </div>
          </div>
        ) : null}

        {state.error ? (
          <p
            aria-live="polite"
            className="mt-5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            role="alert"
          >
            {state.error}
          </p>
        ) : null}

        <form action={formAction} className="mt-6 space-y-5">
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="booking-room"
            >
              Room
            </label>
            <select
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              id="booking-room"
              name="roomCode"
              onChange={(event) => handleRoomChange(event.target.value)}
              required
              value={selectedRoom?.code ?? ""}
            >
              {roomsByBlock.map(([block, blockRooms]) => (
                <optgroup key={block} label={block}>
                  {blockRooms.map((room) => (
                    <option key={room.id} value={room.code}>
                      {room.code} — {room.name_ms ?? room.name ?? room.code}
                      {room.floor?.name ? ` (${room.floor.name})` : ""}
                      {room.is_blocked ? " [Blocked]" : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            {state.fieldErrors?.roomCode?.[0] ? (
              <p className="mt-1 text-sm text-rose-700">
                {state.fieldErrors.roomCode[0]}
              </p>
            ) : null}
          </div>

          {selectedRoom?.is_blocked ? (
            <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900">
              This room is currently blocked
              {selectedRoom.block_reason
                ? `: ${selectedRoom.block_reason}`
                : "."}
            </p>
          ) : null}

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="booking-date"
            >
              Date
            </label>
            <input
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              id="booking-date"
              min={minDate}
              name="bookingDate"
              onChange={(event) => handleDateChange(event.target.value)}
              required
              type="date"
              value={bookingDate}
            />
            <p className="mt-1 text-xs text-slate-500">
              Earliest bookable date: {minDate} (at least 1 day in advance).
            </p>
            {state.fieldErrors?.bookingDate?.[0] ? (
              <p className="mt-1 text-sm text-rose-700">
                {state.fieldErrors.bookingDate[0]}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="booking-start"
              >
                Start time
              </label>
              <input
                className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                id="booking-start"
                max="21:59"
                min="08:00"
                name="startTime"
                onChange={(event) => setStartTime(event.target.value)}
                required
                type="time"
                value={startTime}
              />
              {state.fieldErrors?.startTime?.[0] ? (
                <p className="mt-1 text-sm text-rose-700">
                  {state.fieldErrors.startTime[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="booking-end"
              >
                End time
              </label>
              <input
                className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                id="booking-end"
                max="22:00"
                min="08:01"
                name="endTime"
                onChange={(event) => setEndTime(event.target.value)}
                required
                type="time"
                value={endTime}
              />
              {state.fieldErrors?.endTime?.[0] ? (
                <p className="mt-1 text-sm text-rose-700">
                  {state.fieldErrors.endTime[0]}
                </p>
              ) : null}
            </div>
          </div>

          {conflictDetected ? (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-950">
              Warning: The selected time overlaps an existing booking on{" "}
              {bookingDate}.
            </p>
          ) : null}

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="booking-purpose"
            >
              Purpose (optional)
            </label>
            <input
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              id="booking-purpose"
              maxLength={200}
              name="purpose"
              onChange={(event) => setPurpose(event.target.value)}
              placeholder="e.g. Group project discussion"
              type="text"
              value={purpose}
            />
            {state.fieldErrors?.purpose?.[0] ? (
              <p className="mt-1 text-sm text-rose-700">
                {state.fieldErrors.purpose[0]}
              </p>
            ) : null}
          </div>

          <button
            className="min-h-12 w-full rounded-lg bg-sky-700 px-4 text-base font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={pending || Boolean(selectedRoom?.is_blocked)}
            type="submit"
          >
            {pending ? "Confirming booking..." : "Confirm booking"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              {selectedRoom ? `${selectedRoom.code} availability` : "Availability"}
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {bookingDate} · Tap &ldquo;Use&rdquo; on any open hour to fill the
              form.
            </p>
          </div>
          {selectedRoom ? (
            <Link
              className="text-sm font-semibold text-sky-800 underline"
              href={`/rooms/${encodeURIComponent(selectedRoom.code)}`}
            >
              Room details
            </Link>
          ) : null}
        </div>

        {slotsError ? (
          <p
            className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            role="alert"
          >
            {slotsError}
          </p>
        ) : null}

        {selectedRoom ? (
          <SlotGrid
            bookings={bookings}
            date={bookingDate}
            loading={loadingSlots}
            onRefresh={handleRefresh}
            onSelectHour={(start, end) => {
              setStartTime(start);
              setEndTime(end);
            }}
            roomId={selectedRoom.id}
            timetables={timetables}
          />
        ) : (
          <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">
            No bookable rooms are available right now.
          </p>
        )}
      </section>
    </div>
  );
}
