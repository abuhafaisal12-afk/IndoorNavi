import { z } from "zod";

export const BOOKING_TIMEZONE = "Asia/Kuala_Lumpur";
export const BOOKING_OPEN_TIME = "08:00";
export const BOOKING_CLOSE_TIME = "22:00";
export const BOOKING_OPEN_HOUR = 8;
export const BOOKING_CLOSE_HOUR = 22;
export const BOOKING_OPEN_MINUTES = BOOKING_OPEN_HOUR * 60;
export const BOOKING_CLOSE_MINUTES = BOOKING_CLOSE_HOUR * 60;
export const BOOKING_MIN_LEAD_DAYS = 1;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})(?::00)?$/;

export type BookingFormState = {
  error?: string;
  fieldErrors?: {
    roomCode?: string[];
    bookingDate?: string[];
    startTime?: string[];
    endTime?: string[];
    purpose?: string[];
  };
  booking?: {
    id: string;
    roomCode: string;
    roomName: string;
    bookingDate: string;
    startTime: string;
    endTime: string;
    purpose: string | null;
  };
};

export type CancelBookingState = {
  error?: string;
  cancelledId?: string;
};

export function parseTimeToMinutes(value: string): number | null {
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

export function formatTimeDisplay(value: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(value.trim());
  return match ? `${match[1]}:${match[2]}` : value;
}

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [yearPart, monthPart, dayPart] = value.split("-");
  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function getCampusDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOKING_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDaysToDateString(dateStr: string, days: number): string {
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

export function getMinBookingDate(now: Date = new Date()): string {
  return addDaysToDateString(getCampusDateString(now), BOOKING_MIN_LEAD_DAYS);
}

export function getIsoDayOfWeek(dateStr: string): number {
  const [yearPart, monthPart, dayPart] = dateStr.split("-");
  const date = new Date(
    Date.UTC(Number(yearPart), Number(monthPart) - 1, Number(dayPart), 12, 0, 0),
  );
  const utcDay = date.getUTCDay();
  return utcDay === 0 ? 7 : utcDay;
}

export function buildCreateBookingSchema(minDate: string) {
  return z
    .object({
      roomCode: z.string().trim().min(1, "Select a room to book."),
      bookingDate: z
        .string()
        .trim()
        .refine(isValidDateString, "Choose a valid booking date.")
        .refine(
          (value) => value >= minDate,
          `Bookings must be made at least ${BOOKING_MIN_LEAD_DAYS} day in advance (earliest: ${minDate}).`,
        ),
      startTime: z
        .string()
        .trim()
        .refine((value) => {
          const minutes = parseTimeToMinutes(value);
          return (
            minutes !== null &&
            minutes >= BOOKING_OPEN_MINUTES &&
            minutes < BOOKING_CLOSE_MINUTES
          );
        }, `Start time must be between ${BOOKING_OPEN_TIME} and ${BOOKING_CLOSE_TIME}.`),
      endTime: z
        .string()
        .trim()
        .refine((value) => {
          const minutes = parseTimeToMinutes(value);
          return (
            minutes !== null &&
            minutes > BOOKING_OPEN_MINUTES &&
            minutes <= BOOKING_CLOSE_MINUTES
          );
        }, `End time must be between ${BOOKING_OPEN_TIME} and ${BOOKING_CLOSE_TIME}.`),
      purpose: z
        .string()
        .trim()
        .max(200, "Purpose must be 200 characters or fewer.")
        .optional()
        .transform((value) => (value && value.length > 0 ? value : null)),
    })
    .refine(
      (data) => {
        const start = parseTimeToMinutes(data.startTime);
        const end = parseTimeToMinutes(data.endTime);
        return start !== null && end !== null && end > start;
      },
      {
        message: "End time must be after start time.",
        path: ["endTime"],
      },
    );
}

export const cancelBookingSchema = z.object({
  bookingId: z.string().uuid("Invalid booking identifier."),
});

export const availabilityQuerySchema = z.object({
  roomCode: z.string().trim().min(1, "Room code is required.").max(64),
  date: z.string().trim().refine(isValidDateString, "A valid YYYY-MM-DD date is required."),
});
