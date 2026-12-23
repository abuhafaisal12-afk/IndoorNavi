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
import { RoomTypeThumbnail } from "@/components/rooms/RoomTypeThumbnail";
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
  applicantName?: string;
  applicantEmail?: string;
};

const initialState: BookingFormState = {};

function toMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function BookingWorkbench({
  rooms,
  minDate,
  initialRoomCode,
  initialDate,
  initialBookings,
  initialTimetables,
  applicantName = "",
  applicantEmail = "",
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
    () =>
      rooms.find((room) => room.code === selectedRoomCode) ?? rooms[0] ?? null,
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

  const overlappingClasses = useMemo(() => {
    const startMin = toMinutes(startTime);
    const endMin = toMinutes(endTime);
    if (endMin <= startMin) {
      return [];
    }
    return timetables.filter((entry) => {
      const classStart = toMinutes(entry.start_time);
      const classEnd = toMinutes(entry.end_time);
      return startMin < classEnd && endMin > classStart;
    });
  }, [endTime, startTime, timetables]);

  const handleSelectHour = (slotStart: string, slotEnd: string) => {
    const currentStartMin = toMinutes(startTime);
    const clickedStartMin = toMinutes(slotStart);
    const clickedEndMin = toMinutes(slotEnd);

    // Clicking a later hour extends the current selection if no booking conflict sits between them
    if (
      clickedStartMin > currentStartMin &&
      !hasBookingConflict(startTime, slotEnd, bookings)
    ) {
      setEndTime(slotEnd);
      return;
    }

    if (clickedEndMin > clickedStartMin) {
      setStartTime(slotStart);
      setEndTime(slotEnd);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top split: CHOOSE A SLOT calendar (left) + Selected room summary card (right) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-3xl bg-white p-5 text-slate-950 shadow-2xl sm:p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-[0.14em] text-violet-700 uppercase">
                Choose a slot
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-slate-950">
                {selectedRoom
                  ? `${selectedRoom.code} · ${bookingDate}`
                  : "Room availability"}
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Tap an open hour to select (or a later hour to extend)
            </p>
          </div>

          {slotsError ? (
            <p
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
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
              onSelectHour={handleSelectHour}
              roomId={selectedRoom.id}
              selectedEndTime={endTime}
              selectedStartTime={startTime}
              timetables={timetables}
            />
          ) : (
            <p className="rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
              No bookable rooms are available right now.
            </p>
          )}
        </section>

        <aside className="rounded-3xl border border-white/30 bg-[#cfc9dc] p-5 text-slate-950 shadow-xl sm:p-6 lg:col-span-5">
          <label
            className="block text-xs font-bold tracking-wider text-slate-700 uppercase"
            htmlFor="booking-room"
          >
            Selected room
          </label>
          <select
            className="mt-2 min-h-12 w-full rounded-xl border border-slate-900/15 bg-white px-3 text-sm font-medium text-slate-950 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-300"
            id="booking-room"
            onChange={(event) => handleRoomChange(event.target.value)}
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

          {selectedRoom ? (
            <div className="mt-5 space-y-4">
              <div className="flex items-center gap-4">
                <RoomTypeThumbnail
                  block={selectedRoom.block}
                  code={selectedRoom.code}
                  roomType={selectedRoom.room_type}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-2xl font-bold text-violet-800">
                    {selectedRoom.code}
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    {selectedRoom.block}
                    {selectedRoom.floor?.name
                      ? ` · ${selectedRoom.floor.name}`
                      : ""}
                  </p>
                  <p className="text-xs text-slate-700">
                    {selectedRoom.room_type}
                  </p>
                  <span
                    className={
                      selectedRoom.is_blocked
                        ? "mt-2 inline-flex rounded-full bg-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-900"
                        : "mt-2 inline-flex rounded-full bg-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-950"
                    }
                  >
                    {selectedRoom.is_blocked ? "Blocked" : "Bookable"}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/70 p-4 text-sm">
                <p className="font-semibold text-slate-900">
                  {selectedRoom.name_ms ?? selectedRoom.name ?? selectedRoom.code}
                </p>
                {selectedRoom.name_en ? (
                  <p className="mt-0.5 text-xs text-slate-600">
                    {selectedRoom.name_en}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                  <Link
                    className="text-violet-800 underline underline-offset-4 hover:text-violet-950"
                    href={`/rooms/${encodeURIComponent(selectedRoom.code)}`}
                  >
                    Room details &amp; timetable
                  </Link>
                  <Link
                    className="text-slate-700 underline underline-offset-4 hover:text-slate-950"
                    href={`/navigate?dest=${encodeURIComponent(selectedRoom.code)}`}
                  >
                    Navigate here
                  </Link>
                </div>
              </div>

              {selectedRoom.is_blocked ? (
                <p className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-900">
                  This room is currently blocked
                  {selectedRoom.block_reason
                    ? `: ${selectedRoom.block_reason}`
                    : "."}
                </p>
              ) : null}
            </div>
          ) : null}
        </aside>
      </div>

      {/* Bottom card: White Booking Application form matching Figma p.7 */}
      <section className="rounded-3xl bg-white p-5 text-slate-950 shadow-2xl sm:p-8">
        <h2 className="text-lg font-bold text-violet-700">
          Booking Application Form
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Operating hours are 08:00 – 22:00 with at least 1 day lead time and no
          slot length limit.
        </p>

        {state.booking ? (
          <div
            className="mt-5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-950"
            role="status"
          >
            <p className="font-semibold">Booking confirmed</p>
            <p className="mt-1">
              {state.booking.roomCode} ({state.booking.roomName}) on{" "}
              <span className="font-semibold">{state.booking.bookingDate}</span>
              ,{" "}
              <span className="font-semibold">
                {state.booking.startTime} – {state.booking.endTime}
              </span>
              .
            </p>
            {state.booking.purpose ? (
              <p className="mt-1 text-emerald-900">
                Purpose: {state.booking.purpose}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-4">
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
            className="mt-5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
            role="alert"
          >
            {state.error}
          </p>
        ) : null}

        <form action={formAction} className="mt-6 space-y-5">
          <input
            name="roomCode"
            type="hidden"
            value={selectedRoom?.code ?? ""}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-600 uppercase"
                htmlFor="booking-applicant-name"
              >
                Applicant Name
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-violet-200 bg-slate-50 px-4 text-sm font-medium text-slate-700"
                disabled
                id="booking-applicant-name"
                readOnly
                type="text"
                value={applicantName || "UM Account Holder"}
              />
            </div>
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-600 uppercase"
                htmlFor="booking-applicant-email"
              >
                University Email
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-violet-200 bg-slate-50 px-4 text-sm font-medium text-slate-700"
                disabled
                id="booking-applicant-email"
                readOnly
                type="text"
                value={applicantEmail || "Signed-in UM user"}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-700 uppercase"
                htmlFor="booking-date"
              >
                Date
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-violet-300 bg-white px-3.5 text-base text-slate-950 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200"
                id="booking-date"
                min={minDate}
                name="bookingDate"
                onChange={(event) => handleDateChange(event.target.value)}
                required
                type="date"
                value={bookingDate}
              />
              {state.fieldErrors?.bookingDate?.[0] ? (
                <p className="mt-1 text-xs text-rose-700">
                  {state.fieldErrors.bookingDate[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-700 uppercase"
                htmlFor="booking-start"
              >
                Start time
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-violet-300 bg-white px-3.5 text-base text-slate-950 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200"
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
                <p className="mt-1 text-xs text-rose-700">
                  {state.fieldErrors.startTime[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-700 uppercase"
                htmlFor="booking-end"
              >
                End time
              </label>
              <input
                className="min-h-12 w-full rounded-xl border border-violet-300 bg-white px-3.5 text-base text-slate-950 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200"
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
                <p className="mt-1 text-xs text-rose-700">
                  {state.fieldErrors.endTime[0]}
                </p>
              ) : null}
            </div>
          </div>

          {conflictDetected ? (
            <p className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              Warning: The selected time overlaps an existing booking or admin
              block on {bookingDate}.
            </p>
          ) : null}

          {overlappingClasses.length > 0 ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-950">
              Note: Selected time overlaps a Semester I scheduled class (
              {overlappingClasses.map((c) => c.course_code).join(", ")}). You
              may still submit this booking, but verify the room is free before
              using.
            </p>
          ) : null}

          <div>
            <label
              className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-700 uppercase"
              htmlFor="booking-purpose"
            >
              Purpose (optional)
            </label>
            <input
              className="min-h-12 w-full rounded-xl border border-violet-300 bg-white px-4 text-base text-slate-950 placeholder:text-slate-400 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-200"
              id="booking-purpose"
              maxLength={200}
              name="purpose"
              onChange={(event) => setPurpose(event.target.value)}
              placeholder="e.g. UMHACKATHON / Group project discussion"
              type="text"
              value={purpose}
            />
            {state.fieldErrors?.purpose?.[0] ? (
              <p className="mt-1 text-xs text-rose-700">
                {state.fieldErrors.purpose[0]}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              className="inline-flex min-h-12 items-center justify-center rounded-xl border border-violet-300 bg-violet-50 px-6 text-sm font-semibold text-violet-900 hover:bg-violet-100"
              href="/search"
            >
              ← Back
            </Link>
            <button
              className="fin-btn-primary inline-flex min-h-12 items-center justify-center rounded-xl px-8 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60"
              disabled={pending || Boolean(selectedRoom?.is_blocked)}
              type="submit"
            >
              {pending ? "Confirming booking..." : "Book Slot"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
