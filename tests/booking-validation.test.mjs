import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCreateBookingSchema,
  getIsoDayOfWeek,
  getMinBookingDate,
  isValidDateString,
  parseTimeToMinutes,
} from "../lib/booking/validation.ts";
import {
  buildHourlyAvailability,
  hasBookingConflict,
  intervalsOverlap,
} from "../lib/booking/slots.ts";

test("enforces operating hours (08:00-22:00) with no slot length limit", () => {
  const schema = buildCreateBookingSchema("2026-12-22");

  // Short 15-minute slot is allowed
  assert.equal(
    schema.safeParse({
      roomCode: "THE-CUBES",
      bookingDate: "2026-12-22",
      startTime: "08:00",
      endTime: "08:15",
      purpose: "Quick sync",
    }).success,
    true,
  );

  // Full operating-day 14-hour slot is allowed
  assert.equal(
    schema.safeParse({
      roomCode: "MM1",
      bookingDate: "2026-12-22",
      startTime: "08:00",
      endTime: "22:00",
      purpose: "",
    }).success,
    true,
  );

  // Before 08:00 rejected
  assert.equal(
    schema.safeParse({
      roomCode: "MM1",
      bookingDate: "2026-12-22",
      startTime: "07:59",
      endTime: "09:00",
    }).success,
    false,
  );

  // After 22:00 rejected
  assert.equal(
    schema.safeParse({
      roomCode: "MM1",
      bookingDate: "2026-12-22",
      startTime: "21:00",
      endTime: "22:01",
    }).success,
    false,
  );

  // End time before or equal to start time rejected
  assert.equal(
    schema.safeParse({
      roomCode: "MM1",
      bookingDate: "2026-12-22",
      startTime: "10:00",
      endTime: "10:00",
    }).success,
    false,
  );
  assert.equal(
    schema.safeParse({
      roomCode: "MM1",
      bookingDate: "2026-12-22",
      startTime: "12:00",
      endTime: "11:00",
    }).success,
    false,
  );
});

test("enforces at least 1-day lead time in campus timezone and rejects invalid calendar dates", () => {
  // 2026-12-21T10:00:00+08:00 -> campus date is 2026-12-21 -> min booking date is 2026-12-22
  const minDate = getMinBookingDate(new Date("2026-12-21T02:00:00Z"));
  assert.equal(minDate, "2026-12-22");

  const schema = buildCreateBookingSchema(minDate);
  assert.equal(
    schema.safeParse({
      roomCode: "BK1",
      bookingDate: "2026-12-21",
      startTime: "10:00",
      endTime: "11:00",
    }).success,
    false,
  );
  assert.equal(
    schema.safeParse({
      roomCode: "BK1",
      bookingDate: "2026-12-22",
      startTime: "10:00",
      endTime: "11:00",
    }).success,
    true,
  );
  assert.equal(isValidDateString("2026-02-30"), false);
  assert.equal(isValidDateString("2026-12-22"), true);
});

test("maps YYYY-MM-DD dates to ISO day of week (1=Mon .. 7=Sun)", () => {
  assert.equal(getIsoDayOfWeek("2026-12-21"), 1); // Monday
  assert.equal(getIsoDayOfWeek("2026-12-26"), 6); // Saturday
  assert.equal(getIsoDayOfWeek("2026-12-27"), 7); // Sunday
});

test("detects booking time overlaps without flagging adjacent slots", () => {
  assert.equal(parseTimeToMinutes("08:30:00"), 510);
  assert.equal(intervalsOverlap("10:00", "11:00", "11:00", "12:00"), false);
  assert.equal(intervalsOverlap("10:00", "11:01", "11:00", "12:00"), true);
  assert.equal(
    hasBookingConflict("09:30", "10:30", [
      { start_time: "08:00:00", end_time: "09:30:00", status: "confirmed" },
      { start_time: "10:30:00", end_time: "12:00:00", status: "confirmed" },
    ]),
    false,
  );
  assert.equal(
    hasBookingConflict("09:30", "10:30", [
      { start_time: "10:00:00", end_time: "11:00:00", status: "admin_blocked" },
    ]),
    true,
  );
});

test("builds 14 hourly availability rows from 08:00 to 22:00 with bookings and classes", () => {
  const rows = buildHourlyAvailability(
    [
      { start_time: "09:00:00", end_time: "11:00:00", status: "confirmed" },
      { start_time: "14:00:00", end_time: "15:00:00", status: "admin_blocked" },
    ],
    [
      {
        id: "t1",
        course_code: "WIX2001",
        title: null,
        start_time: "10:00:00",
        end_time: "12:00:00",
        lecturer: "NH",
      },
    ],
  );

  assert.equal(rows.length, 14);
  assert.equal(rows[0]?.startTime, "08:00");
  assert.equal(rows[0]?.state, "open");
  assert.equal(rows[1]?.state, "booked"); // 09:00-10:00
  assert.equal(rows[2]?.state, "booked"); // 10:00-11:00 (booked + class)
  assert.equal(rows[2]?.timetables.length, 1);
  assert.equal(rows[3]?.state, "open"); // 11:00-12:00 (class only, no booking)
  assert.equal(rows[3]?.timetables.length, 1);
  assert.equal(rows[6]?.state, "admin_blocked"); // 14:00-15:00
  assert.equal(rows[13]?.endTime, "22:00");
});
