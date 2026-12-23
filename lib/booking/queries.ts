import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getIsoDayOfWeek } from "@/lib/booking/validation";
import type {
  AvailabilitySlot,
  DayTimetableEntry,
} from "@/lib/booking/slots";

export type BookableRoomOption = {
  id: string;
  code: string;
  name: string | null;
  name_ms: string | null;
  name_en: string | null;
  block: string;
  room_type: string;
  is_bookable: boolean;
  is_blocked: boolean;
  block_reason: string | null;
  floor: {
    block: string;
    level: number;
    name: string | null;
  } | null;
};

export type RoomAvailabilityData = {
  room: BookableRoomOption;
  date: string;
  bookings: AvailabilitySlot[];
  timetables: DayTimetableEntry[];
};

export type UserBookingRecord = {
  id: string;
  room_id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  purpose: string | null;
  status: "confirmed" | "cancelled" | "admin_blocked";
  created_at: string;
  room: {
    code: string;
    name: string | null;
    name_ms: string | null;
    name_en: string | null;
    block: string;
    floor: {
      name: string | null;
    } | null;
  } | null;
};

const roomOptionSelect =
  "id,code,name,name_ms,name_en,block,room_type,is_bookable,is_blocked,block_reason,floor:floors(block,level,name)";

function normalizeFloor<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value ?? null;
}

export async function getBookableRooms(): Promise<{
  data: BookableRoomOption[] | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select(roomOptionSelect)
    .eq("is_bookable", true)
    .order("block")
    .order("code");

  if (error) {
    return { data: null, error: "Unable to load rooms for booking." };
  }

  const rooms: BookableRoomOption[] = (data ?? []).map((row) => ({
    ...row,
    floor: normalizeFloor(row.floor),
  }));

  return { data: rooms, error: null };
}

export async function getRoomScheduleById(
  roomId: string,
  date: string,
): Promise<{
  data: { bookings: AvailabilitySlot[]; timetables: DayTimetableEntry[] } | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const dayOfWeek = getIsoDayOfWeek(date);

  const [availabilityResult, timetableResult] = await Promise.all([
    supabase
      .from("booking_availability")
      .select("start_time,end_time,status")
      .eq("room_id", roomId)
      .eq("booking_date", date)
      .order("start_time"),
    supabase
      .from("timetables")
      .select("id,course_code,title,start_time,end_time,lecturer")
      .eq("room_id", roomId)
      .eq("day_of_week", dayOfWeek)
      .order("start_time"),
  ]);

  if (availabilityResult.error || timetableResult.error) {
    return {
      data: null,
      error: "Unable to load schedule for the selected date.",
    };
  }

  const bookings: AvailabilitySlot[] = (availabilityResult.data ?? []).filter(
    (slot): slot is AvailabilitySlot =>
      slot.status === "confirmed" || slot.status === "admin_blocked",
  );

  return {
    data: {
      bookings,
      timetables: timetableResult.data ?? [],
    },
    error: null,
  };
}

export async function getRoomAvailability(
  roomCode: string,
  date: string,
): Promise<{
  data: RoomAvailabilityData | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const roomResult = await supabase
    .from("rooms")
    .select(roomOptionSelect)
    .eq("code", roomCode)
    .maybeSingle();

  if (roomResult.error) {
    return { data: null, error: "Unable to load room availability." };
  }

  if (!roomResult.data) {
    return { data: null, error: null };
  }

  const dayOfWeek = getIsoDayOfWeek(date);

  const [availabilityResult, timetableResult] = await Promise.all([
    supabase
      .from("booking_availability")
      .select("start_time,end_time,status")
      .eq("room_id", roomResult.data.id)
      .eq("booking_date", date)
      .order("start_time"),
    supabase
      .from("timetables")
      .select("id,course_code,title,start_time,end_time,lecturer")
      .eq("room_id", roomResult.data.id)
      .eq("day_of_week", dayOfWeek)
      .order("start_time"),
  ]);

  if (availabilityResult.error || timetableResult.error) {
    return { data: null, error: "Unable to load schedule for the selected date." };
  }

  const bookings: AvailabilitySlot[] = (availabilityResult.data ?? [])
    .filter(
      (slot): slot is AvailabilitySlot =>
        slot.status === "confirmed" || slot.status === "admin_blocked",
    );

  return {
    data: {
      room: {
        ...roomResult.data,
        floor: normalizeFloor(roomResult.data.floor),
      },
      date,
      bookings,
      timetables: timetableResult.data ?? [],
    },
    error: null,
  };
}

export async function getUserBookings(userId: string): Promise<{
  data: UserBookingRecord[] | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id,room_id,booking_date,start_time,end_time,purpose,status,created_at,room:rooms(code,name,name_ms,name_en,block,floor:floors(name))",
    )
    .eq("user_id", userId)
    .order("booking_date", { ascending: false })
    .order("start_time", { ascending: false });

  if (error) {
    return { data: null, error: "Unable to load your booking history." };
  }

  const bookings: UserBookingRecord[] = (data ?? []).map((row) => {
    const rawRoom = Array.isArray(row.room) ? (row.room[0] ?? null) : row.room;
    return {
      id: row.id,
      room_id: row.room_id,
      booking_date: row.booking_date,
      start_time: row.start_time,
      end_time: row.end_time,
      purpose: row.purpose,
      status: row.status as UserBookingRecord["status"],
      created_at: row.created_at,
      room: rawRoom
        ? {
            ...rawRoom,
            floor: normalizeFloor(rawRoom.floor),
          }
        : null,
    };
  });

  return { data: bookings, error: null };
}
