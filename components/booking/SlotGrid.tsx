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
  onRefresh?: () => void;
  onSelectHour?: (startTime: string, endTime: string) => void;
};

export function SlotGrid({
  roomId,
  date,
  bookings,
  timetables,
  loading = false,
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          Operating hours: <span className="font-medium text-slate-900">08:00 – 22:00</span>
        </p>
        {loading ? (
          <span className="text-xs font-medium text-sky-700">Updating slots...</span>
        ) : null}
      </div>

      {bookings.length > 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
          <p className="font-semibold">Recorded bookings on {date}</p>
          <ul className="mt-1.5 space-y-1">
            {bookings.map((slot, index) => (
              <li key={`${slot.start_time}-${slot.end_time}-${index}`}>
                {formatTimeDisplay(slot.start_time)} – {formatTimeDisplay(slot.end_time)}{" "}
                <span className="text-xs font-medium uppercase tracking-wide text-amber-800">
                  ({slot.status === "admin_blocked" ? "Blocked" : "Booked"})
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
        {rows.map((row) => {
          const isOpen = row.state === "open";
          const badgeClass =
            row.state === "admin_blocked"
              ? "bg-rose-100 text-rose-900"
              : row.state === "booked"
                ? "bg-amber-100 text-amber-900"
                : "bg-emerald-50 text-emerald-800";
          const badgeLabel =
            row.state === "admin_blocked"
              ? "Blocked"
              : row.state === "booked"
                ? "Booked"
                : "No booking";

          return (
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
              key={row.hour}
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-slate-900">{row.label}</p>
                {row.timetables.length > 0 ? (
                  <p className="mt-0.5 text-xs text-sky-800">
                    Scheduled class:{" "}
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
                    className="min-h-11 rounded-lg border border-sky-200 bg-sky-50 px-3 text-xs font-semibold text-sky-900 hover:bg-sky-100"
                    onClick={() => onSelectHour(row.startTime, row.endTime)}
                    type="button"
                  >
                    Use
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs leading-5 text-slate-500">
        Scheduled classes are from the Semester I 2026/2027 timetable snapshot.
        No recorded booking does not guarantee live physical occupancy.
      </p>
    </div>
  );
}
