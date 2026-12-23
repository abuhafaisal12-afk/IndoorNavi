import assert from "node:assert/strict";
import test from "node:test";
import { matchesRoomCategory, ROOM_CATEGORIES } from "../lib/rooms/categories.ts";
import { partitionUserBookings } from "../lib/booking/tabs.ts";

test("matchesRoomCategory groups FCSIT room types accurately", () => {
  assert.equal(ROOM_CATEGORIES.length, 5);
  assert.equal(matchesRoomCategory("Tutorial Room", "all"), true);
  assert.equal(matchesRoomCategory("Tutorial Room", "tutorial"), true);
  assert.equal(matchesRoomCategory("Tutorial Room", "lab"), false);

  assert.equal(matchesRoomCategory("Lab", "lab"), true);
  assert.equal(matchesRoomCategory("Research Lab", "lab"), true);
  assert.equal(matchesRoomCategory("Lecture Hall", "lecture"), true);
  assert.equal(matchesRoomCategory("Lecture Room", "lecture"), true);
  assert.equal(matchesRoomCategory("Lecture Room", "tutorial"), false);

  assert.equal(matchesRoomCategory("Seminar Room", "other"), true);
  assert.equal(matchesRoomCategory("Prayer Room", "other"), true);
  assert.equal(matchesRoomCategory("Bridge / Landmark", "other"), true);
  assert.equal(matchesRoomCategory("Research Lab", "other"), false);
});

test("partitionUserBookings separates upcoming, history, and cancelled/blocked records", () => {
  const sample = [
    { id: "1", status: "confirmed", booking_date: "2026-12-25", start_time: "10:00:00" },
    { id: "2", status: "confirmed", booking_date: "2026-12-23", start_time: "09:00:00" },
    { id: "3", status: "confirmed", booking_date: "2026-12-20", start_time: "14:00:00" },
    { id: "4", status: "cancelled", booking_date: "2026-12-28", start_time: "11:00:00" },
    { id: "5", status: "admin_blocked", booking_date: "2026-12-24", start_time: "12:00:00" },
  ];

  const result = partitionUserBookings(sample, "2026-12-23");

  assert.deepEqual(
    result.upcoming.map((item) => item.id),
    ["2", "1"],
  );
  assert.deepEqual(
    result.history.map((item) => item.id),
    ["3"],
  );
  assert.deepEqual(
    result.cancelled.map((item) => item.id),
    ["4", "5"],
  );
});
