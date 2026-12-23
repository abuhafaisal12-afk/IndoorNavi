"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  buildHourlyAvailability,
  type AvailabilitySlot,
  type DayTimetableEntry,
} from "@/lib/booking/slots";
import { formatTimeDisplay } from "@/lib/booking/validation";

type SlotGridProps = {
  roomId: string;
  date: string;
  bookings: AvailabilitySlot[];
  timetables: DayTimetableEntry[];
  loading?: boolean;
  selectedStartTime?: string;
  selectedEndTime?: string;
  onRefresh?: () => void;
  onSelectHour?: (startTime: string, endTime: string) => void;
};

function toMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function SlotGrid({
  roomId,
  date,
  bookings,
  timetables,
  loading = false,
  selectedStartTime,
  selectedEndTime,
  onRefresh,
  onSelectHour,
}: SlotGridProps) {
  useEffect(() => {
    if (!roomId || !onRefresh) {
      return;
    }

    const supabase = createClient();
    const channel = supabase
      .channel(`bookings-room-${roomId}-${date}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
          filter: `room_id=eq.${roomId}`,
        },
        () => {
          onRefresh();
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [roomId, date, onRefresh]);

  const rows = buildHourlyAvailability(bookings, timetables);
  const selStart = selectedStartTime ? toMinutes(selectedStartTime) : null;
  const selEnd = selectedEndTime ? toMinutes(selectedEndTime) : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Operating hours:{" "}
          <span className="font-semibold text-slate-900">08:00 – 22:00</span>
        </p>
        {loading ? (
          <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800">
            Updating slots...
          </span>
        ) : null}
      </div>

      {bookings.length > 0 ? (
        <div className="rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-sm text-amber-950">
          <p className="font-semibold">Recorded bookings on {date}</p>
          <ul className="mt-1.5 space-y-1">
            {bookings.map((slot, index) => (
              <li key={`${slot.start_time}-${slot.end_time}-${index}`}>
                {formatTimeDisplay(slot.start_time)} –{" "}
                {formatTimeDisplay(slot.end_time)}{" "}
                <span className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                  ({slot.status === "admin_blocked" ? "Blocked" : "Booked"})
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {rows.map((row) => {
          const isOpen = row.state === "open";
          const hasClass = row.timetables.length > 0;
          const rowStart = row.hour * 60;
          const rowEnd = (row.hour + 1) * 60;
          const isSelected =
            selStart !== null &&
            selEnd !== null &&
            selStart < rowEnd &&
            selEnd > rowStart;

          const rowBg = isSelected
            ? "bg-emerald-100/90"
            : row.state === "admin_blocked"
              ? "bg-slate-200/80"
              : row.state === "booked"
                ? "bg-amber-100/85"
                : hasClass
                  ? "bg-rose-100/70"
                  : "bg-white";

          const badgeClass = isSelected
            ? "bg-emerald-600 text-white"
            : row.state === "admin_blocked"
              ? "bg-slate-700 text-white"
              : row.state === "booked"
                ? "bg-amber-300 text-amber-950"
                : hasClass
                  ? "bg-rose-200 text-rose-950"
                  : "bg-emerald-50 text-emerald-800";

          const badgeLabel = isSelected
            ? "Selected"
            : row.state === "admin_blocked"
              ? "Blocked"
              : row.state === "booked"
                ? "Booked"
                : hasClass
                  ? "Class (open)"
                  : "Open";

          return (
            <div
              className={`flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm transition ${rowBg}`}
              key={row.hour}
            >
              <div className="min-w-0 flex-1">
                <p className="font-mono text-xs font-semibold text-slate-900 sm:text-sm">
                  {row.label}
                </p>
                {hasClass ? (
                  <p className="mt-0.5 text-xs font-medium text-rose-900">
                    CLASS ·{" "}
                    {row.timetables
                      .map((entry) => entry.course_code)
                      .join(", ")}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass}`}
                >
                  {badgeLabel}
                </span>
                {isOpen && onSelectHour ? (
                  <button
                    className={
                      isSelected
                        ? "min-h-10 rounded-xl bg-emerald-700 px-3 text-xs font-semibold text-white hover:bg-emerald-800"
                        : "min-h-10 rounded-xl border border-violet-300 bg-violet-50 px-3 text-xs font-semibold text-violet-900 hover:bg-violet-100"
                    }
                    onClick={() => onSelectHour(row.startTime, row.endTime)}
                    type="button"
                  >
                    {isSelected ? "Selected" : "Select"}
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* 5-state legend matching Figma p.7 */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2 text-center text-[11px] font-bold tracking-wide uppercase sm:grid-cols-5">
        <span className="rounded-lg bg-rose-200 px-2 py-1.5 text-rose-950">
          Class
        </span>
        <span className="rounded-lg bg-emerald-200 px-2 py-1.5 text-emerald-950">
          Selected
        </span>
        <span className="rounded-lg bg-amber-200 px-2 py-1.5 text-amber-950">
          Booked
        </span>
        <span className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-800">
          Open
        </span>
        <span className="rounded-lg bg-slate-400 px-2 py-1.5 text-white">
          Blocked
        </span>
      </div>

      <p className="text-xs leading-5 text-slate-500">
        Scheduled classes are from the Semester I 2026/2027 timetable snapshot
        and remain bookable unless another booking or admin block exists. No
        recorded booking does not guarantee live physical occupancy.
      </p>
    </div>
  );
}
