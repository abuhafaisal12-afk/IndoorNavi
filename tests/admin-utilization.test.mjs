import assert from "node:assert/strict";
import test from "node:test";
import {
  computeDailyUtilizationSeries,
  computeRoomUtilization,
  enumerateDatesInRange,
  mergeIntervals,
  sumMergedMinutes,
} from "../lib/admin/utilization.ts";

test("enumerates inclusive dates and merges overlapping intervals without double-counting", () => {
  assert.deepEqual(enumerateDatesInRange("2026-12-21", "2026-12-23"), [
    "2026-12-21",
    "2026-12-22",
    "2026-12-23",
  ]);
  assert.deepEqual(enumerateDatesInRange("2026-12-24", "2026-12-23"), []);

  const merged = mergeIntervals([
    { start: 600, end: 720 }, // 10:00-12:00
    { start: 660, end: 780 }, // 11:00-13:00 (overlaps)
    { start: 780, end: 840 }, // 13:00-14:00 (adjacent)
    { start: 900, end: 960 }, // 15:00-16:00 (separate)
  ]);

  assert.deepEqual(merged, [
    { start: 600, end: 840 },
    { start: 900, end: 960 },
  ]);
  assert.equal(sumMergedMinutes(merged), 300);
});

test("computes per-room utilization combining confirmed bookings and timetable without double-counting", () => {
  // 2026-12-21 is Monday (ISO day 1), 2026-12-22 is Tuesday (ISO day 2)
  const report = computeRoomUtilization({
    rooms: [
      {
        id: "r1",
        code: "BK1",
        name: "Bilik Kuliah 1",
        name_ms: "Bilik Kuliah 1",
        name_en: "Lecture Room 1",
        block: "Blok A",
        room_type: "Lecture Room",
        is_bookable: true,
        is_blocked: false,
        floorName: "Aras Bawah",
      },
      {
        id: "r2",
        code: "BT1",
        name: "Bilik Tutorial 1",
        name_ms: "Bilik Tutorial 1",
        name_en: "Tutorial Room 1",
        block: "Blok B",
        room_type: "Tutorial Room",
        is_bookable: true,
        is_blocked: false,
        floorName: "Aras Bawah",
      },
    ],
    bookings: [
      // Monday 09:00-11:00 confirmed (overlaps 10:00-12:00 timetable -> union is 09:00-12:00 = 3h)
      {
        room_id: "r1",
        booking_date: "2026-12-21",
        start_time: "09:00:00",
        end_time: "11:00:00",
        status: "confirmed",
      },
      // Tuesday 14:00-16:00 admin_blocked (tracked separately, not counted as confirmed booking)
      {
        room_id: "r1",
        booking_date: "2026-12-22",
        start_time: "14:00:00",
        end_time: "16:00:00",
        status: "admin_blocked",
      },
    ],
    timetables: [
      // Monday 10:00-12:00 class in BK1
      {
        room_id: "r1",
        day_of_week: 1,
        start_time: "10:00:00",
        end_time: "12:00:00",
      },
    ],
    from: "2026-12-21",
    to: "2026-12-22",
  });

  assert.equal(report.dayCount, 2);
  assert.equal(report.totalRooms, 2);
  assert.equal(report.totalConfirmedBookings, 1);
  assert.equal(report.totalAdminBlocks, 1);

  const bk1 = report.rows.find((row) => row.code === "BK1");
  const bt1 = report.rows.find((row) => row.code === "BT1");
  assert.ok(bk1);
  assert.ok(bt1);

  // BK1: 2h booked, 2h timetable, 2h admin_blocked, 3h combined occupied (09:00-12:00) out of 28h (2 * 14h)
  assert.equal(bk1.bookedHours, 2);
  assert.equal(bk1.timetableHours, 2);
  assert.equal(bk1.adminBlockedHours, 2);
  assert.equal(bk1.combinedOccupiedHours, 3);
  assert.equal(bk1.utilizationPercent, 10.7); // 3 / 28 = 10.714...

  // BT1: 0 usage
  assert.equal(bt1.combinedOccupiedHours, 0);
  assert.equal(bt1.utilizationPercent, 0);

  // Sorted highest utilization first
  assert.equal(report.rows[0]?.code, "BK1");
});

test("computeDailyUtilizationSeries returns one daily point per date with merged utilization", () => {
  const series = computeDailyUtilizationSeries({
    rooms: [
      { id: "r1" },
      { id: "r2" },
    ],
    bookings: [
      {
        room_id: "r1",
        booking_date: "2026-12-21",
        start_time: "09:00:00",
        end_time: "11:00:00",
        status: "confirmed",
      },
    ],
    timetables: [
      {
        room_id: "r1",
        day_of_week: 1,
        start_time: "10:00:00",
        end_time: "12:00:00",
      },
    ],
    from: "2026-12-21",
    to: "2026-12-22",
  });

  assert.equal(series.length, 2);
  assert.equal(series[0]?.date, "2026-12-21");
  assert.equal(series[0]?.dayLabel, "M");
  assert.equal(series[0]?.occupiedHours, 3);
  assert.equal(series[0]?.availableHours, 28);
  assert.equal(series[0]?.utilizationPercent, 10.7);
  assert.equal(series[1]?.date, "2026-12-22");
  assert.equal(series[1]?.dayLabel, "T");
  assert.equal(series[1]?.occupiedHours, 0);
  assert.equal(series[1]?.utilizationPercent, 0);
});
