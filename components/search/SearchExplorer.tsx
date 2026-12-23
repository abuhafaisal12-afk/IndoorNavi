"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RoomTypeThumbnail } from "@/components/rooms/RoomTypeThumbnail";
import { RoomSearchBox } from "@/components/search/RoomSearchBox";
import {
  buildHourlyAvailability,
  type AvailabilitySlot,
  type DayTimetableEntry,
} from "@/lib/booking/slots";
import { addDaysToDateString } from "@/lib/booking/validation";
import {
  matchesRoomCategory,
  ROOM_CATEGORIES,
  type RoomCategoryId,
} from "@/lib/rooms/categories";
import type { DirectoryRoom } from "@/lib/rooms/search";

type SearchExplorerProps = {
  rooms: DirectoryRoom[];
  initialQuery?: string;
  minDate: string;
  initialSelectedCode: string | null;
  initialBookings: AvailabilitySlot[];
  initialTimetables: DayTimetableEntry[];
};

const WEEKDAY_SHORT = ["S", "M", "T", "W", "T", "F", "S"] as const;
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function parseDateParts(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0));
  return {
    dayNumber: date.getUTCDate(),
    weekdayShort: WEEKDAY_SHORT[date.getUTCDay()] ?? "?",
    monthName: MONTH_NAMES[date.getUTCMonth()] ?? "",
    shortLabel: date.toLocaleDateString("en-MY", {
      weekday: "short",
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  };
}

export function SearchExplorer({
  rooms,
  initialQuery = "",
  minDate,
  initialSelectedCode,
  initialBookings,
  initialTimetables,
}: SearchExplorerProps) {
  const [category, setCategory] = useState<RoomCategoryId>("all");
  const [selectedCode, setSelectedCode] = useState<string | null>(
    initialSelectedCode,
  );
  const [selectedDate, setSelectedDate] = useState(minDate);
  const [fetchedSchedule, setFetchedSchedule] = useState<{
    key: string;
    bookings: AvailabilitySlot[];
    timetables: DayTimetableEntry[];
    error: string | null;
  } | null>(null);

  const filteredRooms = useMemo(
    () => rooms.filter((room) => matchesRoomCategory(room.room_type, category)),
    [rooms, category],
  );

  const activeRoom = useMemo(() => {
    if (filteredRooms.length === 0) {
      return null;
    }
    return (
      filteredRooms.find((room) => room.code === selectedCode) ??
      filteredRooms[0] ??
      null
    );
  }, [filteredRooms, selectedCode]);

  const activeRoomCode = activeRoom?.code ?? null;
  const activeScheduleKey = activeRoomCode
    ? `${activeRoomCode}::${selectedDate}`
    : null;
  const isInitialSchedule =
    activeRoomCode === initialSelectedCode && selectedDate === minDate;

  useEffect(() => {
    if (!activeRoomCode || !activeScheduleKey || isInitialSchedule) {
      return;
    }

    const controller = new AbortController();
    const params = new URLSearchParams({
      roomCode: activeRoomCode,
      date: selectedDate,
    });

    fetch(`/api/bookings/availability?${params.toString()}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = (await response.json()) as {
          bookings?: AvailabilitySlot[];
          timetables?: DayTimetableEntry[];
          error?: string;
        };
        if (!response.ok) {
          throw new Error(
            payload.error ?? "Unable to load schedule for this room.",
          );
        }
        setFetchedSchedule({
          key: activeScheduleKey,
          bookings: payload.bookings ?? [],
          timetables: payload.timetables ?? [],
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        setFetchedSchedule({
          key: activeScheduleKey,
          bookings: [],
          timetables: [],
          error: "Unable to load schedule right now.",
        });
      });

    return () => controller.abort();
  }, [activeRoomCode, activeScheduleKey, isInitialSchedule, selectedDate]);

  const scheduleError = isInitialSchedule
    ? null
    : fetchedSchedule?.key === activeScheduleKey
      ? fetchedSchedule.error
      : null;
  const loadingSchedule =
    Boolean(activeScheduleKey) &&
    !isInitialSchedule &&
    fetchedSchedule?.key !== activeScheduleKey;

  const dateStrip = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const iso = addDaysToDateString(minDate, index);
        return { iso, ...parseDateParts(iso) };
      }),
    [minDate],
  );

  const selectedDateMeta = parseDateParts(selectedDate);
  const hourlyRows = useMemo(() => {
    const activeBookings = isInitialSchedule
      ? initialBookings
      : fetchedSchedule?.key === activeScheduleKey
        ? fetchedSchedule.bookings
        : [];
    const activeTimetables = isInitialSchedule
      ? initialTimetables
      : fetchedSchedule?.key === activeScheduleKey
        ? fetchedSchedule.timetables
        : [];
    return buildHourlyAvailability(activeBookings, activeTimetables);
  }, [
    activeScheduleKey,
    fetchedSchedule,
    initialBookings,
    initialTimetables,
    isInitialSchedule,
  ]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Find a room
        </h1>
        <p className="mt-1 text-sm text-slate-300">
          Search across {rooms.length} confirmed FCSIT spaces by code, Malay
          name, or English name.
        </p>
      </header>

      <RoomSearchBox
        buttonLabel="Search"
        initialQuery={initialQuery}
        placeholder="Search by room code, Malay or English name..."
        variant="dashboard"
      />

      <div
        aria-label="Filter rooms by category"
        className="flex flex-wrap items-center gap-2"
        role="group"
      >
        {ROOM_CATEGORIES.map((option) => {
          const isActive = category === option.id;
          return (
            <button
              aria-pressed={isActive}
              className={
                isActive
                  ? "min-h-10 rounded-full bg-white/85 px-4 text-xs font-semibold text-violet-950 shadow-sm transition"
                  : "min-h-10 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-medium text-slate-200 transition hover:border-violet-400/40 hover:bg-white/10"
              }
              key={option.id}
              onClick={() => setCategory(option.id)}
              type="button"
            >
              {option.label}
            </button>
          );
        })}
        {initialQuery ? (
          <Link
            className="ml-auto text-xs font-semibold text-violet-300 underline underline-offset-4 hover:text-white"
            href="/search"
          >
            Clear search &ldquo;{initialQuery}&rdquo;
          </Link>
        ) : null}
      </div>

      {filteredRooms.length === 0 ? (
        <div className="rounded-3xl border border-white/12 bg-[#171422]/90 p-8 text-center">
          <p className="text-base font-semibold text-white">
            No rooms matched your filter
          </p>
          <p className="mt-1.5 text-sm text-slate-400">
            Try switching to &ldquo;All rooms&rdquo; or searching another room
            code or name.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left column: Room cards */}
          <section className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-slate-300 uppercase">
                FCSIT spaces · {filteredRooms.length}
              </h2>
              <span className="text-xs text-slate-400">
                Select a room to preview schedule
              </span>
            </div>

            <ul className="space-y-3">
              {filteredRooms.map((room) => {
                const isSelected = activeRoom?.code === room.code;
                const statusLabel = room.is_blocked
                  ? "Blocked"
                  : room.is_bookable
                    ? "Bookable"
                    : "Not bookable";

                return (
                  <li key={room.code}>
                    <div
                      className={
                        isSelected
                          ? "rounded-3xl border border-white/40 bg-[#cfc9dc] p-4 text-slate-950 shadow-xl transition sm:p-5"
                          : "rounded-3xl border border-white/12 bg-[#1a1629]/85 p-4 text-white shadow-md transition hover:border-violet-400/40 sm:p-5"
                      }
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <button
                          className="flex min-w-0 flex-1 items-center gap-4 text-left focus-visible:outline-2 focus-visible:outline-violet-400"
                          onClick={() => setSelectedCode(room.code)}
                          type="button"
                        >
                          <RoomTypeThumbnail
                            block={room.block}
                            code={room.code}
                            roomType={room.room_type}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3
                                className={
                                  isSelected
                                    ? "text-xl font-bold tracking-tight text-violet-700"
                                    : "text-xl font-bold tracking-tight text-white"
                                }
                              >
                                {room.code}
                              </h3>
                              <span
                                className={
                                  room.is_blocked
                                    ? "inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:text-rose-200"
                                    : room.is_bookable
                                      ? isSelected
                                        ? "inline-flex items-center gap-1.5 rounded-full bg-emerald-600/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-900"
                                        : "inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300"
                                      : "inline-flex items-center gap-1.5 rounded-full bg-slate-500/20 px-2.5 py-1 text-[11px] font-semibold text-slate-400"
                                }
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    room.is_blocked
                                      ? "bg-rose-500"
                                      : room.is_bookable
                                        ? "bg-emerald-500"
                                        : "bg-slate-400"
                                  }`}
                                />
                                {statusLabel}
                              </span>
                            </div>

                            <p
                              className={
                                isSelected
                                  ? "mt-1 truncate text-sm font-semibold text-slate-900"
                                  : "mt-1 truncate text-sm font-medium text-slate-200"
                              }
                            >
                              {room.name_ms ?? room.name ?? "Name unavailable"}
                            </p>
                            {room.name_en ? (
                              <p
                                className={
                                  isSelected
                                    ? "truncate text-xs text-slate-700"
                                    : "truncate text-xs text-slate-400"
                                }
                              >
                                {room.name_en}
                              </p>
                            ) : null}

                            <p
                              className={
                                isSelected
                                  ? "mt-1.5 text-xs font-medium text-slate-700"
                                  : "mt-1.5 text-xs text-slate-400"
                              }
                            >
                              {room.block} ·{" "}
                              {room.floor?.name ?? "Floor unavailable"} ·{" "}
                              {room.room_type}
                              {room.capacity !== null
                                ? ` · Capacity ${room.capacity}`
                                : ""}
                            </p>
                          </div>
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-black/10 pt-3">
                        <Link
                          className={
                            isSelected
                              ? "inline-flex min-h-10 items-center rounded-xl border border-slate-900/15 bg-white/75 px-3.5 text-xs font-semibold text-slate-900 hover:bg-white"
                              : "inline-flex min-h-10 items-center rounded-xl border border-white/15 bg-white/5 px-3.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                          }
                          href={`/rooms/${encodeURIComponent(room.code)}`}
                        >
                          Details
                        </Link>
                        {room.is_bookable && !room.is_blocked ? (
                          <Link
                            className="fin-btn-primary inline-flex min-h-10 items-center rounded-xl px-4 text-xs font-semibold text-white"
                            href={`/bookings?room=${encodeURIComponent(room.code)}&date=${encodeURIComponent(selectedDate)}`}
                          >
                            Book Slot
                          </Link>
                        ) : null}
                        <Link
                          className={
                            isSelected
                              ? "inline-flex min-h-10 items-center rounded-xl bg-slate-900/80 px-4 text-xs font-semibold text-white hover:bg-slate-900"
                              : "inline-flex min-h-10 items-center rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20"
                          }
                          href={`/navigate?dest=${encodeURIComponent(room.code)}`}
                        >
                          Navigate
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Right column: Sticky white BOOKING SCHEDULE panel */}
          <aside className="lg:col-span-5">
            <div className="rounded-3xl bg-white p-5 text-slate-950 shadow-2xl lg:sticky lg:top-6">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-extrabold tracking-[0.14em] text-violet-700 uppercase">
                    Booking Schedule
                  </p>
                  {activeRoom ? (
                    <h2 className="mt-1 text-lg font-bold text-slate-950">
                      {activeRoom.code} · {selectedDateMeta.monthName}
                    </h2>
                  ) : null}
                </div>
                {loadingSchedule ? (
                  <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-semibold text-violet-800">
                    Updating…
                  </span>
                ) : null}
              </div>

              {/* 7-day date strip */}
              <div className="mt-4 grid grid-cols-7 gap-1 text-center">
                {dateStrip.map((day) => {
                  const isActiveDay = day.iso === selectedDate;
                  return (
                    <button
                      className={
                        isActiveDay
                          ? "flex flex-col items-center rounded-xl bg-slate-900 py-2 text-white shadow-sm"
                          : "flex flex-col items-center rounded-xl py-2 text-slate-700 hover:bg-violet-50"
                      }
                      key={day.iso}
                      onClick={() => setSelectedDate(day.iso)}
                      type="button"
                    >
                      <span className="text-[10px] font-semibold opacity-75">
                        {day.weekdayShort}
                      </span>
                      <span className="mt-0.5 text-xs font-bold">
                        {day.dayNumber}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between border-y border-slate-200 py-2 text-xs font-semibold text-slate-600">
                <span>{selectedDateMeta.shortLabel}</span>
                <span>08:00 – 22:00</span>
              </div>

              {scheduleError ? (
                <p
                  className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                  role="alert"
                >
                  {scheduleError}
                </p>
              ) : null}

              <div className="mt-3 max-h-[26rem] divide-y divide-slate-100 overflow-y-auto pr-1">
                {hourlyRows.map((row) => {
                  const hasClass = row.timetables.length > 0;
                  const blockBg =
                    row.state === "admin_blocked"
                      ? "bg-slate-200 text-slate-900"
                      : row.state === "booked"
                        ? "bg-amber-200/80 text-amber-950"
                        : hasClass
                          ? "bg-rose-200/80 text-rose-950"
                          : "bg-slate-50/70 text-slate-500";

                  return (
                    <div
                      className="flex items-center gap-3 py-1.5 text-xs"
                      key={row.hour}
                    >
                      <span className="w-12 shrink-0 font-mono text-[11px] font-medium text-slate-500">
                        {row.startTime}
                      </span>
                      <div
                        className={`flex min-h-9 flex-1 items-center justify-between rounded-xl px-3 py-1.5 ${blockBg}`}
                      >
                        <span className="font-semibold">
                          {row.state === "admin_blocked"
                            ? "Blocked"
                            : row.state === "booked"
                              ? "Booked"
                              : hasClass
                                ? `Class · ${row.timetables.map((t) => t.course_code).join(", ")}`
                                : "No recorded booking"}
                        </span>
                        {hasClass && row.state !== "open" ? (
                          <span className="text-[10px] font-medium opacity-80">
                            {row.timetables.map((t) => t.course_code).join(", ")}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="mt-3 text-[11px] leading-4 text-slate-500">
                Semester I timetable snapshot &amp; recorded bookings — not live
                physical occupancy.
              </p>

              {activeRoom ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                    href={`/rooms/${encodeURIComponent(activeRoom.code)}`}
                  >
                    Full timetable
                  </Link>
                  {activeRoom.is_bookable && !activeRoom.is_blocked ? (
                    <Link
                      className="fin-btn-primary inline-flex min-h-10 flex-1 items-center justify-center rounded-xl px-3 text-xs font-semibold text-white"
                      href={`/bookings?room=${encodeURIComponent(activeRoom.code)}&date=${encodeURIComponent(selectedDate)}`}
                    >
                      Book {activeRoom.code}
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
