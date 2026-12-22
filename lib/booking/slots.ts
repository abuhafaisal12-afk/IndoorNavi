const BOOKING_OPEN_HOUR = 8;
const BOOKING_CLOSE_HOUR = 22;
const TIME_PATTERN = /^(\d{2}):(\d{2})(?::00)?$/;

function parseTimeToMinutes(value: string): number | null {
  const match = TIME_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  return hours * 60 + minutes;
}

function formatTimeDisplay(value: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(value.trim());
  return match ? `${match[1]}:${match[2]}` : value;
}

export type AvailabilitySlot = {
  start_time: string;
  end_time: string;
  status: "confirmed" | "admin_blocked";
};

export type DayTimetableEntry = {
  id: string;
  course_code: string;
  title: string | null;
  start_time: string;
  end_time: string;
  lecturer: string | null;
};

export type HourlyAvailabilityRow = {
  hour: number;
  startTime: string;
  endTime: string;
  label: string;
  bookings: AvailabilitySlot[];
  timetables: DayTimetableEntry[];
  state: "open" | "booked" | "admin_blocked";
};

export function intervalsOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  const aStart = parseTimeToMinutes(startA);
  const aEnd = parseTimeToMinutes(endA);
  const bStart = parseTimeToMinutes(startB);
  const bEnd = parseTimeToMinutes(endB);

  if (aStart === null || aEnd === null || bStart === null || bEnd === null) {
    return false;
  }

  return aStart < bEnd && bStart < aEnd;
}

export function hasBookingConflict(
  startTime: string,
  endTime: string,
  slots: AvailabilitySlot[],
): boolean {
  return slots.some((slot) =>
    intervalsOverlap(startTime, endTime, slot.start_time, slot.end_time),
  );
}

export function buildHourlyAvailability(
  bookings: AvailabilitySlot[],
  timetables: DayTimetableEntry[],
): HourlyAvailabilityRow[] {
  const rows: HourlyAvailabilityRow[] = [];

  for (let hour = BOOKING_OPEN_HOUR; hour < BOOKING_CLOSE_HOUR; hour += 1) {
    const startTime = `${String(hour).padStart(2, "0")}:00`;
    const endTime = `${String(hour + 1).padStart(2, "0")}:00`;

    const overlappingBookings = bookings.filter((slot) =>
      intervalsOverlap(startTime, endTime, slot.start_time, slot.end_time),
    );
    const overlappingTimetables = timetables.filter((entry) =>
      intervalsOverlap(startTime, endTime, entry.start_time, entry.end_time),
    );

    const hasAdminBlock = overlappingBookings.some(
      (slot) => slot.status === "admin_blocked",
    );
    const state: HourlyAvailabilityRow["state"] = hasAdminBlock
      ? "admin_blocked"
      : overlappingBookings.length > 0
        ? "booked"
        : "open";

    rows.push({
      hour,
      startTime,
      endTime,
      label: `${formatTimeDisplay(startTime)} – ${formatTimeDisplay(endTime)}`,
      bookings: overlappingBookings,
      timetables: overlappingTimetables,
      state,
    });
  }

  return rows;
}
