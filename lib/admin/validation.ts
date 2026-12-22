import { z } from "zod";

const ROOM_CODE_PATTERN = /^[A-Z0-9-]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(\d{2}):(\d{2})(?::00)?$/;
const BOOKING_OPEN_TIME = "08:00";
const BOOKING_CLOSE_TIME = "22:00";
const BOOKING_OPEN_MINUTES = 8 * 60;
const BOOKING_CLOSE_MINUTES = 22 * 60;

export const MAX_UTILIZATION_RANGE_DAYS = 90;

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

function isValidDateString(value: string): boolean {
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

export type RoomFormState = {
  error?: string;
  success?: string;
  fieldErrors?: {
    roomId?: string[];
    code?: string[];
    nameMs?: string[];
    nameEn?: string[];
    floorId?: string[];
    roomType?: string[];
    capacity?: string[];
    facilities?: string[];
  };
};

export type RoomBlockActionState = {
  error?: string;
  success?: string;
  roomId?: string;
};

export type AdminTimeBlockState = {
  error?: string;
  success?: string;
  overriddenCount?: number;
  fieldErrors?: {
    roomId?: string[];
    bookingDate?: string[];
    startTime?: string[];
    endTime?: string[];
    reason?: string[];
  };
};

export type AdminCancelBookingState = {
  error?: string;
  cancelledId?: string;
};

export function normalizeRoomCode(value: string): string {
  return value.trim().toUpperCase();
}

export function parseFacilitiesInput(value: string): string[] {
  const seen = new Set<string>();
  const facilities: string[] = [];

  for (const part of value.split(/[,\n]/)) {
    const cleaned = part.trim().replace(/\s+/g, " ");
    if (!cleaned) {
      continue;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      facilities.push(cleaned);
    }
  }

  return facilities;
}

export function parseCheckboxFlag(value: string | null | undefined): boolean {
  if (!value) {
    return false;
  }
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "on" || normalized === "1";
}

const roomBaseFields = {
  code: z
    .string()
    .transform(normalizeRoomCode)
    .refine(
      (value) => value.length >= 2 && value.length <= 40,
      "Room code must be between 2 and 40 characters.",
    )
    .refine(
      (value) => ROOM_CODE_PATTERN.test(value),
      "Room code may only contain uppercase letters, numbers, and hyphens.",
    ),
  nameMs: z
    .string()
    .trim()
    .min(1, "Malay room name is required.")
    .max(160, "Malay room name must be 160 characters or fewer."),
  nameEn: z
    .string()
    .trim()
    .max(160, "English room name must be 160 characters or fewer.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  floorId: z.string().uuid("Select a valid block and floor."),
  roomType: z
    .string()
    .trim()
    .min(1, "Room type is required.")
    .max(80, "Room type must be 80 characters or fewer."),
  capacity: z
    .string()
    .trim()
    .optional()
    .transform((value, ctx): number | null => {
      if (!value) {
        return null;
      }
      if (!/^\d+$/.test(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Capacity must be a positive whole number.",
        });
        return z.NEVER;
      }
      const parsed = Number.parseInt(value, 10);
      if (parsed < 1 || parsed > 2000) {
        ctx.addIssue({
          code: "custom",
          message: "Capacity must be between 1 and 2000.",
        });
        return z.NEVER;
      }
      return parsed;
    }),
  facilities: z
    .string()
    .optional()
    .transform((value) => parseFacilitiesInput(value ?? ""))
    .refine(
      (items) => items.length <= 30,
      "List at most 30 facilities per room.",
    )
    .refine(
      (items) => items.every((item) => item.length <= 80),
      "Each facility label must be 80 characters or fewer.",
    ),
  isBookable: z.boolean(),
};

export const createRoomSchema = z.object(roomBaseFields);

export const updateRoomSchema = z.object({
  roomId: z.string().uuid("Invalid room identifier."),
  ...roomBaseFields,
});

export const updateRoomBlockSchema = z.object({
  roomId: z.string().uuid("Invalid room identifier."),
  isBlocked: z.boolean(),
  blockReason: z
    .string()
    .trim()
    .max(240, "Block reason must be 240 characters or fewer.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
});

export const createAdminTimeBlockSchema = z
  .object({
    roomId: z.string().uuid("Select a valid room."),
    bookingDate: z
      .string()
      .trim()
      .refine(isValidDateString, "Choose a valid block date."),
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
    reason: z
      .string()
      .trim()
      .max(200, "Reason must be 200 characters or fewer.")
      .optional()
      .transform((value) => (value && value.length > 0 ? value : null)),
    forceOverride: z.boolean(),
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

export const adminCancelBookingSchema = z.object({
  bookingId: z.string().uuid("Invalid booking identifier."),
});

export function countInclusiveDays(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = from.split("-").map(Number);
  const [toYear, toMonth, toDay] = to.split("-").map(Number);
  const startMs = Date.UTC(fromYear ?? 0, (fromMonth ?? 1) - 1, fromDay ?? 1);
  const endMs = Date.UTC(toYear ?? 0, (toMonth ?? 1) - 1, toDay ?? 1);
  return Math.floor((endMs - startMs) / 86_400_000) + 1;
}

export const utilizationFilterSchema = z
  .object({
    from: z.string().trim().refine(isValidDateString, "Invalid start date."),
    to: z.string().trim().refine(isValidDateString, "Invalid end date."),
    block: z.string().trim().max(40).optional(),
  })
  .refine((data) => data.to >= data.from, {
    message: "End date must be on or after start date.",
    path: ["to"],
  })
  .refine(
    (data) => countInclusiveDays(data.from, data.to) <= MAX_UTILIZATION_RANGE_DAYS,
    {
      message: `Date range cannot exceed ${MAX_UTILIZATION_RANGE_DAYS} days.`,
      path: ["to"],
    },
  );
