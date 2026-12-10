import { z } from "zod";

export function tokenizeRoomQuery(query: string): string[] {
  return [...new Set(query.trim().split(/\s+/).filter(Boolean))];
}

export type RoomSearchRoom = {
  code: string;
  name: string | null;
  name_ms: string | null;
  name_en: string | null;
  block: string;
  room_type: string;
  capacity: number | null;
  facilities: string[];
  floor: {
    block: string;
    level: number;
    name: string | null;
  } | null;
};

export function intersectRoomMatches(
  tokenMatches: ReadonlyArray<ReadonlyArray<RoomSearchRoom>>,
): RoomSearchRoom[] {
  if (tokenMatches.length === 0) {
    return [];
  }

  const firstMatches = tokenMatches[0];
  if (!firstMatches) {
    return [];
  }

  const remainingRooms = new Map(
    firstMatches.map((room) => [room.code, room]),
  );

  for (const matches of tokenMatches.slice(1)) {
    const matchingCodes = new Set(matches.map((room) => room.code));
    for (const code of remainingRooms.keys()) {
      if (!matchingCodes.has(code)) {
        remainingRooms.delete(code);
      }
    }
  }

  return [...remainingRooms.values()].sort((first, second) =>
    first.code.localeCompare(second.code),
  );
}

export const roomSearchResponseSchema = z.object({
  rooms: z.array(
    z.object({
      code: z.string(),
      name: z.string().nullable(),
      name_ms: z.string().nullable(),
      name_en: z.string().nullable(),
      block: z.string(),
      room_type: z.string(),
      capacity: z.number().nullable(),
      facilities: z.array(z.string()),
      floor: z
        .object({
          block: z.string(),
          level: z.number(),
          name: z.string().nullable(),
        })
        .nullable(),
    }),
  ),
});

export const roomSearchErrorSchema = z.object({
  error: z.string(),
});
