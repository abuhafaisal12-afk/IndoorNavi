import assert from "node:assert/strict";
import test from "node:test";
import { buildWeeklyTimetableMatrix } from "../lib/rooms/timetable-matrix.ts";

function timetable(id, day, start, end) {
  return {
    id,
    day_of_week: day,
    start_time: `${start}:00`,
    end_time: `${end}:00`,
  };
}

test("adds weekend columns only when entries exist on those days", () => {
  const weekdays = buildWeeklyTimetableMatrix([
    timetable("weekday", 1, "08:00", "09:00"),
  ]);
  const weekend = buildWeeklyTimetableMatrix([
    timetable("saturday", 6, "08:00", "09:00"),
    timetable("sunday", 7, "08:00", "09:00"),
  ]);

  assert.deepEqual(weekdays.days, [1, 2, 3, 4, 5]);
  assert.deepEqual(weekend.days, [1, 2, 3, 4, 5, 6, 7]);
});

test("merges multi-hour sessions across their covered hourly slots", () => {
  const session = timetable("long-session", 1, "08:00", "11:00");
  const matrix = buildWeeklyTimetableMatrix([session]);

  assert.deepEqual(matrix.blocksByDay.get(1)?.get(0), {
    startSlot: 0,
    endSlot: 3,
    timetables: [session],
  });
  assert.deepEqual([...matrix.coveredSlotsByDay.get(1)], [1, 2]);
});

test("keeps adjacent sessions separate", () => {
  const first = timetable("first", 1, "08:00", "10:00");
  const adjacent = timetable("adjacent", 1, "10:00", "11:00");
  const matrix = buildWeeklyTimetableMatrix([first, adjacent]);

  assert.deepEqual([...matrix.blocksByDay.get(1)?.keys()], [0, 2]);
});

test("combines overlapping sessions into one collision-free block", () => {
  const first = timetable("first", 1, "08:00", "10:00");
  const overlapping = timetable("overlapping", 1, "09:00", "12:00");
  const matrix = buildWeeklyTimetableMatrix([first, overlapping]);

  assert.deepEqual(matrix.blocksByDay.get(1)?.get(0), {
    startSlot: 0,
    endSlot: 4,
    timetables: [first, overlapping],
  });
  assert.deepEqual([...matrix.coveredSlotsByDay.get(1)], [1, 2, 3]);
});
