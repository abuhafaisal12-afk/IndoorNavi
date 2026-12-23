const TIME_PATTERN = /^(\d{2}):(\d{2})(?::00)?$/;
const BOOKING_OPEN_MINUTES = 8 * 60;
const BOOKING_CLOSE_MINUTES = 22 * 60;

export const OPERATING_MINUTES_PER_DAY =
  BOOKING_CLOSE_MINUTES - BOOKING_OPEN_MINUTES;
export const OPERATING_HOURS_PER_DAY = OPERATING_MINUTES_PER_DAY / 60;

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

function addDaysToDateString(dateStr: string, days: number): string {
  const [yearPart, monthPart, dayPart] = dateStr.split("-");
  const date = new Date(
    Date.UTC(Number(yearPart), Number(monthPart) - 1, Number(dayPart), 12, 0, 0),
  );
  date.setUTCDate(date.getUTCDate() + days);

  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getIsoDayOfWeek(dateStr: string): number {
  const [yearPart, monthPart, dayPart] = dateStr.split("-");
  const date = new Date(
    Date.UTC(Number(yearPart), Number(monthPart) - 1, Number(dayPart), 12, 0, 0),
  );
  const utcDay = date.getUTCDay();
  return utcDay === 0 ? 7 : utcDay;
}

export type MinuteInterval = {
  start: number;
  end: number;
};

export type UtilizationRoomInput = {
  id: string;
  code: string;
  name: string | null;
  name_ms: string | null;
  name_en: string | null;
  block: string;
  room_type: string;
  is_bookable: boolean;
  is_blocked: boolean;
  floorName: string | null;
};

export type UtilizationBookingInput = {
  room_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: "confirmed" | "admin_blocked";
};

export type UtilizationTimetableInput = {
  room_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
};

export type RoomUtilizationRow = {
  roomId: string;
  code: string;
  displayName: string;
  block: string;
  floorName: string | null;
  roomType: string;
  isBookable: boolean;
  isBlocked: boolean;
  confirmedBookingsCount: number;
  adminBlocksCount: number;
  bookedMinutes: number;
  timetableMinutes: number;
  adminBlockedMinutes: number;
  combinedOccupiedMinutes: number;
  availableMinutes: number;
  bookedHours: number;
  timetableHours: number;
  adminBlockedHours: number;
  combinedOccupiedHours: number;
  utilizationPercent: number;
};

export type UtilizationReport = {
  from: string;
  to: string;
  dayCount: number;
  operatingHoursPerDay: number;
  totalRooms: number;
  totalConfirmedBookings: number;
  totalAdminBlocks: number;
  totalBookedHours: number;
  totalTimetableHours: number;
  totalAdminBlockedHours: number;
  totalCombinedOccupiedHours: number;
  averageUtilizationPercent: number;
  rows: RoomUtilizationRow[];
};

export function roundHours(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10;
}

export function enumerateDatesInRange(from: string, to: string): string[] {
  if (to < from) {
    return [];
  }

  const dates: string[] = [];
  let cursor = from;
  while (cursor <= to) {
    dates.push(cursor);
    cursor = addDaysToDateString(cursor, 1);
  }
  return dates;
}

export function toOperatingInterval(
  startTime: string,
  endTime: string,
): MinuteInterval | null {
  const rawStart = parseTimeToMinutes(startTime);
  const rawEnd = parseTimeToMinutes(endTime);

  if (rawStart === null || rawEnd === null) {
    return null;
  }

  const start = Math.max(rawStart, BOOKING_OPEN_MINUTES);
  const end = Math.min(rawEnd, BOOKING_CLOSE_MINUTES);

  if (end <= start) {
    return null;
  }

  return { start, end };
}

export function mergeIntervals(intervals: MinuteInterval[]): MinuteInterval[] {
  const valid = intervals
    .filter((interval) => interval.end > interval.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const merged: MinuteInterval[] = [];
  for (const current of valid) {
    const previous = merged[merged.length - 1];
    if (!previous || current.start > previous.end) {
      merged.push({ start: current.start, end: current.end });
    } else if (current.end > previous.end) {
      previous.end = current.end;
    }
  }

  return merged;
}

export function sumMergedMinutes(intervals: MinuteInterval[]): number {
  return mergeIntervals(intervals).reduce(
    (total, interval) => total + (interval.end - interval.start),
    0,
  );
}

export function computeRoomUtilization(params: {
  rooms: UtilizationRoomInput[];
  bookings: UtilizationBookingInput[];
  timetables: UtilizationTimetableInput[];
  from: string;
  to: string;
}): UtilizationReport {
  const { rooms, bookings, timetables, from, to } = params;
  const dates = enumerateDatesInRange(from, to);
  const dayCount = dates.length;
  const availableMinutes = dayCount * OPERATING_MINUTES_PER_DAY;

  const bookingsByRoomAndDate = new Map<
    string,
    { confirmed: MinuteInterval[]; adminBlocked: MinuteInterval[] }
  >();

  for (const booking of bookings) {
    if (booking.booking_date < from || booking.booking_date > to) {
      continue;
    }
    const interval = toOperatingInterval(booking.start_time, booking.end_time);
    if (!interval) {
      continue;
    }
    const key = `${booking.room_id}|${booking.booking_date}`;
    const bucket = bookingsByRoomAndDate.get(key) ?? {
      confirmed: [],
      adminBlocked: [],
    };
    if (booking.status === "confirmed") {
      bucket.confirmed.push(interval);
    } else {
      bucket.adminBlocked.push(interval);
    }
    bookingsByRoomAndDate.set(key, bucket);
  }

  const timetablesByRoomAndDay = new Map<string, MinuteInterval[]>();
  for (const entry of timetables) {
    const interval = toOperatingInterval(entry.start_time, entry.end_time);
    if (!interval) {
      continue;
    }
    const key = `${entry.room_id}|${entry.day_of_week}`;
    const list = timetablesByRoomAndDay.get(key) ?? [];
    list.push(interval);
    timetablesByRoomAndDay.set(key, list);
  }

  const dateDayPairs = dates.map((date) => ({
    date,
    dayOfWeek: getIsoDayOfWeek(date),
  }));

  let totalConfirmedBookings = 0;
  let totalAdminBlocks = 0;
  let totalBookedMinutes = 0;
  let totalTimetableMinutes = 0;
  let totalAdminBlockedMinutes = 0;
  let totalCombinedOccupiedMinutes = 0;

  const rows: RoomUtilizationRow[] = rooms.map((room) => {
    let confirmedBookingsCount = 0;
    let adminBlocksCount = 0;
    let bookedMinutes = 0;
    let timetableMinutes = 0;
    let adminBlockedMinutes = 0;
    let combinedOccupiedMinutes = 0;

    for (const { date, dayOfWeek } of dateDayPairs) {
      const bookingBucket = bookingsByRoomAndDate.get(`${room.id}|${date}`);
      const confirmed = bookingBucket?.confirmed ?? [];
      const adminBlocked = bookingBucket?.adminBlocked ?? [];
      const dayTimetables =
        timetablesByRoomAndDay.get(`${room.id}|${dayOfWeek}`) ?? [];

      confirmedBookingsCount += confirmed.length;
      adminBlocksCount += adminBlocked.length;

      bookedMinutes += sumMergedMinutes(confirmed);
      timetableMinutes += sumMergedMinutes(dayTimetables);
      adminBlockedMinutes += sumMergedMinutes(adminBlocked);
      combinedOccupiedMinutes += sumMergedMinutes([
        ...confirmed,
        ...dayTimetables,
      ]);
    }

    totalConfirmedBookings += confirmedBookingsCount;
    totalAdminBlocks += adminBlocksCount;
    totalBookedMinutes += bookedMinutes;
    totalTimetableMinutes += timetableMinutes;
    totalAdminBlockedMinutes += adminBlockedMinutes;
    totalCombinedOccupiedMinutes += combinedOccupiedMinutes;

    const utilizationPercent =
      availableMinutes > 0
        ? Math.round((combinedOccupiedMinutes / availableMinutes) * 1000) / 10
        : 0;

    return {
      roomId: room.id,
      code: room.code,
      displayName: room.name_ms ?? room.name ?? room.code,
      block: room.block,
      floorName: room.floorName,
      roomType: room.room_type,
      isBookable: room.is_bookable,
      isBlocked: room.is_blocked,
      confirmedBookingsCount,
      adminBlocksCount,
      bookedMinutes,
      timetableMinutes,
      adminBlockedMinutes,
      combinedOccupiedMinutes,
      availableMinutes,
      bookedHours: roundHours(bookedMinutes),
      timetableHours: roundHours(timetableMinutes),
      adminBlockedHours: roundHours(adminBlockedMinutes),
      combinedOccupiedHours: roundHours(combinedOccupiedMinutes),
      utilizationPercent,
    };
  });

  rows.sort(
    (a, b) =>
      b.utilizationPercent - a.utilizationPercent ||
      b.combinedOccupiedMinutes - a.combinedOccupiedMinutes ||
      a.code.localeCompare(b.code),
  );

  const totalAvailableMinutes = rooms.length * availableMinutes;
  const averageUtilizationPercent =
    totalAvailableMinutes > 0
      ? Math.round(
          (totalCombinedOccupiedMinutes / totalAvailableMinutes) * 1000,
        ) / 10
      : 0;

  return {
    from,
    to,
    dayCount,
    operatingHoursPerDay: OPERATING_HOURS_PER_DAY,
    totalRooms: rooms.length,
    totalConfirmedBookings,
    totalAdminBlocks,
    totalBookedHours: roundHours(totalBookedMinutes),
    totalTimetableHours: roundHours(totalTimetableMinutes),
    totalAdminBlockedHours: roundHours(totalAdminBlockedMinutes),
    totalCombinedOccupiedHours: roundHours(totalCombinedOccupiedMinutes),
    averageUtilizationPercent,
    rows,
  };
}

export type DailyUtilizationPoint = {
  date: string;
  dayLabel: string;
  occupiedHours: number;
  availableHours: number;
  utilizationPercent: number;
};

const SHORT_DAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

export function computeDailyUtilizationSeries(params: {
  rooms: ReadonlyArray<{ id: string }>;
  bookings: readonly UtilizationBookingInput[];
  timetables: readonly UtilizationTimetableInput[];
  from: string;
  to: string;
}): DailyUtilizationPoint[] {
  const { rooms, bookings, timetables, from, to } = params;
  const dates = enumerateDatesInRange(from, to);
  if (dates.length === 0) {
    return [];
  }

  const bookingsByRoomAndDate = new Map<string, MinuteInterval[]>();
  for (const booking of bookings) {
    const interval = toOperatingInterval(booking.start_time, booking.end_time);
    if (!interval) {
      continue;
    }
    const key = `${booking.room_id}::${booking.booking_date}`;
    const list = bookingsByRoomAndDate.get(key) ?? [];
    list.push(interval);
    bookingsByRoomAndDate.set(key, list);
  }

  const timetablesByRoomAndDay = new Map<string, MinuteInterval[]>();
  for (const entry of timetables) {
    const interval = toOperatingInterval(entry.start_time, entry.end_time);
    if (!interval) {
      continue;
    }
    const key = `${entry.room_id}::${entry.day_of_week}`;
    const list = timetablesByRoomAndDay.get(key) ?? [];
    list.push(interval);
    timetablesByRoomAndDay.set(key, list);
  }

  const dailyAvailableMinutes = rooms.length * OPERATING_MINUTES_PER_DAY;
  const availableHours = roundHours(dailyAvailableMinutes);

  return dates.map((date) => {
    const dayOfWeek = getIsoDayOfWeek(date);
    let occupiedMinutes = 0;

    for (const room of rooms) {
      const dayBookings =
        bookingsByRoomAndDate.get(`${room.id}::${date}`) ?? [];
      const dayTimetables =
        timetablesByRoomAndDay.get(`${room.id}::${dayOfWeek}`) ?? [];
      occupiedMinutes += sumMergedMinutes(
        mergeIntervals([...dayBookings, ...dayTimetables]),
      );
    }

    const utilizationPercent =
      dailyAvailableMinutes > 0
        ? Math.round((occupiedMinutes / dailyAvailableMinutes) * 1000) / 10
        : 0;

    return {
      date,
      dayLabel: SHORT_DAY_LABELS[dayOfWeek - 1] ?? "?",
      occupiedHours: roundHours(occupiedMinutes),
      availableHours,
      utilizationPercent,
    };
  });
}
