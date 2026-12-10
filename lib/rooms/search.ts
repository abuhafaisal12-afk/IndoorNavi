import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  intersectRoomMatches,
  tokenizeRoomQuery,
  type RoomSearchRoom,
} from "@/lib/rooms/search-terms";

const searchQuerySchema = z
  .string()
  .trim()
  .max(100)
  .refine((query) => tokenizeRoomQuery(query).length <= 6);

const roomSelect =
  "code,name,name_ms,name_en,block,room_type,capacity,facilities,floor:floors(block,level,name)";

export async function searchRooms(input: string, maxResults = 50) {
  const parsedQuery = searchQuerySchema.safeParse(input);

  if (!parsedQuery.success) {
    return {
      rooms: null,
      error: "Search must be 100 characters or fewer and contain at most six words.",
    };
  }

  const tokens = tokenizeRoomQuery(parsedQuery.data);
  if (tokens.length === 0) {
    return { rooms: [], error: null };
  }

  const supabase = await createClient();
  const matchesPerToken = await Promise.all(
    tokens.map(async (token) => {
      const pattern = `%${token.replace(/[\\%_]/g, "\\$&")}%`;
      return Promise.all(
        (["code", "name_ms", "name_en"] as const).map((column) =>
          supabase
            .from("rooms")
            .select(roomSelect)
            .ilike(column, pattern)
            .limit(50),
        ),
      );
    }),
  );

  const matchesByToken: RoomSearchRoom[][] = [];
  for (const [index, tokenResults] of matchesPerToken.entries()) {
    const failedResult = tokenResults.find((result) => result.error);
    if (failedResult?.error) {
      return {
        rooms: null,
        error: "Room search is unavailable. Please try again later.",
      };
    }

    const tokenMatches = new Map<string, RoomSearchRoom>();
    for (const result of tokenResults) {
      for (const room of result.data ?? []) {
        const joinedFloor = Array.isArray(room.floor)
          ? room.floor[0]
          : room.floor;
        tokenMatches.set(room.code, {
          code: room.code,
          name: room.name,
          name_ms: room.name_ms,
          name_en: room.name_en,
          block: room.block,
          room_type: room.room_type,
          capacity: room.capacity,
          facilities: room.facilities,
          floor: joinedFloor ?? null,
        });
      }
    }

    matchesByToken.push([...tokenMatches.values()]);
    if (index > 0 && intersectRoomMatches(matchesByToken).length === 0) {
      break;
    }
  }

  const rooms = intersectRoomMatches(matchesByToken).slice(0, maxResults);

  return { rooms, error: null };
}

export async function getRoomByCode(code: string) {
  const supabase = await createClient();
  return supabase
    .from("rooms")
    .select(roomSelect)
    .eq("code", code)
    .maybeSingle();
}
