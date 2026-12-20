const FIRST_HOUR = 8;
const LAST_HOUR = 21;

export type TimetableSlot = {
  day_of_week: number;
  start_time: string;
  end_time: string;
};

export type TimetableBlock<T> = {
  startSlot: number;
  endSlot: number;
  timetables: T[];
};

export type WeeklyTimetableMatrix<T> = {
  days: number[];
  blocksByDay: Map<number, Map<number, TimetableBlock<T>>>;
  coveredSlotsByDay: Map<number, Set<number>>;
};

function minutesSinceMidnight(time: string) {
  return Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
}

export function buildWeeklyTimetableMatrix<T extends TimetableSlot>(
  timetables: T[],
): WeeklyTimetableMatrix<T> {
  const days = [
    1,
    2,
    3,
    4,
    5,
    ...(timetables.some((timetable) => timetable.day_of_week === 6) ? [6] : []),
    ...(timetables.some((timetable) => timetable.day_of_week === 7) ? [7] : []),
  ];
  const sessionsByDay = new Map<
    number,
    { startSlot: number; endSlot: number; timetable: T }[]
  >(days.map((day) => [day, []]));

  for (const timetable of timetables) {
    const startTime = minutesSinceMidnight(timetable.start_time);
    const endTime = minutesSinceMidnight(timetable.end_time);

    if (
      !Number.isFinite(startTime) ||
      !Number.isFinite(endTime) ||
      endTime <= startTime
    ) {
      throw new Error("Timetable entry has an invalid time range.");
    }

    const daySessions = sessionsByDay.get(timetable.day_of_week);
    if (!daySessions) {
      throw new Error("Timetable entry has an invalid day.");
    }

    const visibleStart = Math.max(startTime, FIRST_HOUR * 60);
    const visibleEnd = Math.min(endTime, LAST_HOUR * 60);
    if (visibleStart >= visibleEnd) {
      continue;
    }

    daySessions.push({
      startSlot: Math.floor((visibleStart - FIRST_HOUR * 60) / 60),
      endSlot: Math.ceil((visibleEnd - FIRST_HOUR * 60) / 60),
      timetable,
    });
  }

  const blocksByDay = new Map<number, Map<number, TimetableBlock<T>>>();
  const coveredSlotsByDay = new Map<number, Set<number>>();

  for (const day of days) {
    const sessions = (sessionsByDay.get(day) ?? []).sort(
      (first, second) =>
        first.startSlot - second.startSlot || first.endSlot - second.endSlot,
    );
    const blocks: TimetableBlock<T>[] = [];

    for (const session of sessions) {
      const previousBlock = blocks.at(-1);

      if (previousBlock && session.startSlot < previousBlock.endSlot) {
        previousBlock.endSlot = Math.max(
          previousBlock.endSlot,
          session.endSlot,
        );
        previousBlock.timetables.push(session.timetable);
      } else {
        blocks.push({
          startSlot: session.startSlot,
          endSlot: session.endSlot,
          timetables: [session.timetable],
        });
      }
    }

    const blocksByStart = new Map(
      blocks.map((block) => [block.startSlot, block]),
    );
    const coveredSlots = new Set<number>();

    for (const block of blocks) {
      for (let slot = block.startSlot + 1; slot < block.endSlot; slot += 1) {
        coveredSlots.add(slot);
      }
    }

    blocksByDay.set(day, blocksByStart);
    coveredSlotsByDay.set(day, coveredSlots);
  }

  return { days, blocksByDay, coveredSlotsByDay };
}
