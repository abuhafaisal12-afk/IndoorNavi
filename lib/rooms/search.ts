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

type RoomTimetable = {
  id: string;
  course_code: string;
  title: string | null;
  day_of_week: number;
  start_time: string;
  end_time: string;
  lecturer: string | null;
  semester: string | null;
};

type RoomDetails = RoomSearchRoom & {
  id: string;
  is_bookable: boolean;
  is_blocked: boolean;
  block_reason: string | null;
  timetables: RoomTimetable[];
};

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

export async function getRoomByCode(
  code: string,
): Promise<{ data: RoomDetails | null; error: { message: string } | null }> {
  const supabase = await createClient();
  const roomResult = await supabase
    .from("rooms")
    .select(`${roomSelect},id,is_bookable,is_blocked,block_reason`)
    .eq("code", code)
    .maybeSingle();

  if (roomResult.error) {
    return { data: null, error: roomResult.error };
  }

  if (!roomResult.data) {
    return { data: null, error: null };
  }

  const timetableResult = await supabase
    .from("timetables")
    .select(
      "id,course_code,title,day_of_week,start_time,end_time,lecturer,semester",
    )
    .eq("room_id", roomResult.data.id)
    .order("day_of_week")
    .order("start_time");

  if (timetableResult.error) {
    return { data: null, error: timetableResult.error };
  }

  const floor = Array.isArray(roomResult.data.floor)
    ? (roomResult.data.floor[0] ?? null)
    : roomResult.data.floor;

  return {
    data: {
      ...roomResult.data,
      floor,
      timetables: timetableResult.data,
    },
    error: null,
  };
}

export type DirectoryRoom = RoomSearchRoom & {
  id: string;
  is_bookable: boolean;
  is_blocked: boolean;
  block_reason: string | null;
};

export async function listDirectoryRooms(query?: string): Promise<{
  rooms: DirectoryRoom[] | null;
  error: string | null;
}> {
  const supabase = await createClient();

  if (query && query.trim().length > 0) {
    const searchResult = await searchRooms(query, 60);
    if (searchResult.error || !searchResult.rooms) {
      return { rooms: null, error: searchResult.error };
    }
    if (searchResult.rooms.length === 0) {
      return { rooms: [], error: null };
    }

    const codes = searchResult.rooms.map((room) => room.code);
    const { data, error } = await supabase
      .from("rooms")
      .select(`${roomSelect},id,is_bookable,is_blocked,block_reason`)
      .in("code", codes)
      .order("block")
      .order("code");

    if (error) {
      return {
        rooms: null,
        error: "Room directory is unavailable. Please try again later.",
      };
    }

    const rooms: DirectoryRoom[] = (data ?? []).map((room) => ({
      ...room,
      floor: Array.isArray(room.floor) ? (room.floor[0] ?? null) : room.floor,
    }));

    return { rooms, error: null };
  }

  const { data, error } = await supabase
    .from("rooms")
    .select(`${roomSelect},id,is_bookable,is_blocked,block_reason`)
    .order("block")
    .order("code");

  if (error) {
    return {
      rooms: null,
      error: "Room directory is unavailable. Please try again later.",
    };
  }

  const rooms: DirectoryRoom[] = (data ?? []).map((room) => ({
    ...room,
    floor: Array.isArray(room.floor) ? (room.floor[0] ?? null) : room.floor,
  }));

  return { rooms, error: null };
}

export async function getCampusDirectoryCounts(): Promise<{
  roomCount: number;
  floorCount: number;
}> {
  try {
    const supabase = await createClient();
    const [roomsResult, floorsResult] = await Promise.all([
      supabase.from("rooms").select("id", { count: "exact", head: true }),
      supabase.from("floors").select("id", { count: "exact", head: true }),
    ]);

    return {
      roomCount: roomsResult.count ?? 45,
      floorCount: floorsResult.count ?? 6,
    };
  } catch {
    return { roomCount: 45, floorCount: 6 };
  }
}
