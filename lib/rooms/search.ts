import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const searchQuerySchema = z.string().trim().max(100);

const roomSelect =
  "code,name,name_ms,name_en,block,room_type,capacity,facilities,floor:floors(block,level,name)";

export async function searchRooms(input: string) {
  const parsedQuery = searchQuerySchema.safeParse(input);

  if (!parsedQuery.success) {
    return {
      rooms: null,
      error: "Search terms must be 100 characters or fewer.",
    };
  }

  const query = parsedQuery.data;
  if (!query) {
    return { rooms: [], error: null };
  }

  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const supabase = await createClient();
  const results = await Promise.all(
    (["code", "name_ms", "name_en"] as const).map((column) =>
      supabase
        .from("rooms")
        .select(roomSelect)
        .ilike(column, pattern)
        .limit(50),
    ),
  );

  const failedResult = results.find((result) => result.error);
  if (failedResult?.error) {
    return {
      rooms: null,
      error: "Room search is unavailable. Please try again later.",
    };
  }

  const roomsByCode = new Map();
  for (const result of results) {
    for (const room of result.data ?? []) {
      roomsByCode.set(room.code, room);
    }
  }

  const rooms = [...roomsByCode.values()]
    .sort((first, second) => first.code.localeCompare(second.code))
    .slice(0, 50);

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
