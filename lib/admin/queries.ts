import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCampusDateString } from "@/lib/booking/validation";
import {
  computeDailyUtilizationSeries,
  computeRoomUtilization,
  type DailyUtilizationPoint,
  type UtilizationBookingInput,
  type UtilizationReport,
  type UtilizationRoomInput,
  type UtilizationTimetableInput,
} from "@/lib/admin/utilization";

export type AdminFloorOption = {
  id: string;
  block: string;
  level: number;
  name: string | null;
};

export type AdminRoomRecord = {
  id: string;
  code: string;
  name: string | null;
  name_ms: string | null;
  name_en: string | null;
  block: string;
  floor_id: string;
  room_type: string;
  capacity: number | null;
  facilities: string[];
  is_bookable: boolean;
  is_blocked: boolean;
  block_reason: string | null;
  floor: {
    id: string;
    block: string;
    level: number;
    name: string | null;
  } | null;
};

export type AdminBookingRecord = {
  id: string;
  room_id: string;
  user_id: string | null;
  booking_date: string;
  start_time: string;
  end_time: string;
  purpose: string | null;
  status: "confirmed" | "cancelled" | "admin_blocked";
  created_at: string;
  room: {
    id: string;
    code: string;
    name: string | null;
    name_ms: string | null;
    block: string;
  } | null;
  profile: {
    full_name: string | null;
    role: "student" | "lecturer" | "admin";
  } | null;
};

export type AdminDashboardSummary = {
  totalRooms: number;
  bookableRooms: number;
  blockedRooms: number;
  upcomingConfirmedBookings: number;
  activeAdminBlocks: number;
};

function normalizeRelation<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value ?? null;
}

export async function getAdminDashboardSummary(): Promise<{
  data: AdminDashboardSummary | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const today = getCampusDateString();

  const [roomsResult, confirmedResult, blocksResult] = await Promise.all([
    supabase.from("rooms").select("id,is_bookable,is_blocked"),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "confirmed")
      .gte("booking_date", today),
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("status", "admin_blocked")
      .gte("booking_date", today),
  ]);

  if (roomsResult.error || confirmedResult.error || blocksResult.error) {
    return {
      data: null,
      error: "Unable to load administration overview statistics.",
    };
  }

  const rooms = roomsResult.data ?? [];
  return {
    data: {
      totalRooms: rooms.length,
      bookableRooms: rooms.filter((room) => room.is_bookable).length,
      blockedRooms: rooms.filter((room) => room.is_blocked).length,
      upcomingConfirmedBookings: confirmedResult.count ?? 0,
      activeAdminBlocks: blocksResult.count ?? 0,
    },
    error: null,
  };
}

export async function getAdminRoomsAndFloors(): Promise<{
  data: { rooms: AdminRoomRecord[]; floors: AdminFloorOption[] } | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const [roomsResult, floorsResult] = await Promise.all([
    supabase
      .from("rooms")
      .select(
        "id,code,name,name_ms,name_en,block,floor_id,room_type,capacity,facilities,is_bookable,is_blocked,block_reason,floor:floors(id,block,level,name)",
      )
      .order("block")
      .order("code"),
    supabase
      .from("floors")
      .select("id,block,level,name")
      .order("block")
      .order("level"),
  ]);

  if (roomsResult.error || floorsResult.error) {
    return {
      data: null,
      error: "Unable to load rooms and floors for administration.",
    };
  }

  const rooms: AdminRoomRecord[] = (roomsResult.data ?? []).map((row) => ({
    ...row,
    facilities: Array.isArray(row.facilities) ? row.facilities : [],
    floor: normalizeRelation(row.floor),
  }));

  return {
    data: {
      rooms,
      floors: floorsResult.data ?? [],
    },
    error: null,
  };
}

export async function getAdminBookingsData(): Promise<{
  data: { bookings: AdminBookingRecord[]; rooms: AdminRoomRecord[] } | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const [bookingsResult, roomsResult] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "id,room_id,user_id,booking_date,start_time,end_time,purpose,status,created_at,room:rooms(id,code,name,name_ms,block),profile:profiles(full_name,role)",
      )
      .order("booking_date", { ascending: false })
      .order("start_time", { ascending: false })
      .limit(300),
    supabase
      .from("rooms")
      .select(
        "id,code,name,name_ms,name_en,block,floor_id,room_type,capacity,facilities,is_bookable,is_blocked,block_reason,floor:floors(id,block,level,name)",
      )
      .order("block")
      .order("code"),
  ]);

  if (bookingsResult.error || roomsResult.error) {
    return {
      data: null,
      error: "Unable to load bookings and room block controls.",
    };
  }

  const bookings: AdminBookingRecord[] = (bookingsResult.data ?? []).map(
    (row) => ({
      id: row.id,
      room_id: row.room_id,
      user_id: row.user_id,
      booking_date: row.booking_date,
      start_time: row.start_time,
      end_time: row.end_time,
      purpose: row.purpose,
      status: row.status as AdminBookingRecord["status"],
      created_at: row.created_at,
      room: normalizeRelation(row.room),
      profile: normalizeRelation(row.profile) as AdminBookingRecord["profile"],
    }),
  );

  const rooms: AdminRoomRecord[] = (roomsResult.data ?? []).map((row) => ({
    ...row,
    facilities: Array.isArray(row.facilities) ? row.facilities : [],
    floor: normalizeRelation(row.floor),
  }));

  return {
    data: { bookings, rooms },
    error: null,
  };
}

export async function getUtilizationReport(params: {
  from: string;
  to: string;
  block?: string;
}): Promise<{
  data: {
    report: UtilizationReport;
    dailySeries: DailyUtilizationPoint[];
    blocks: string[];
  } | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const [roomsResult, bookingsResult, timetablesResult] = await Promise.all([
    supabase
      .from("rooms")
      .select(
        "id,code,name,name_ms,name_en,block,room_type,is_bookable,is_blocked,floor:floors(name)",
      )
      .order("block")
      .order("code"),
    supabase
      .from("bookings")
      .select("room_id,booking_date,start_time,end_time,status")
      .gte("booking_date", params.from)
      .lte("booking_date", params.to)
      .neq("status", "cancelled"),
    supabase
      .from("timetables")
      .select("room_id,day_of_week,start_time,end_time"),
  ]);

  if (roomsResult.error || bookingsResult.error || timetablesResult.error) {
    return {
      data: null,
      error: "Unable to load room utilization data.",
    };
  }

  const allRooms: UtilizationRoomInput[] = (roomsResult.data ?? []).map(
    (row) => {
      const floor = normalizeRelation(row.floor);
      return {
        id: row.id,
        code: row.code,
        name: row.name,
        name_ms: row.name_ms,
        name_en: row.name_en,
        block: row.block,
        room_type: row.room_type,
        is_bookable: row.is_bookable,
        is_blocked: row.is_blocked,
        floorName: floor?.name ?? null,
      };
    },
  );

  const blocks = [...new Set(allRooms.map((room) => room.block))].sort();
  const selectedBlock =
    params.block && params.block !== "all" ? params.block : undefined;

  const filteredRooms = selectedBlock
    ? allRooms.filter((room) => room.block === selectedBlock)
    : allRooms;

  const filteredRoomIds = new Set(filteredRooms.map((room) => room.id));

  const bookings: UtilizationBookingInput[] = (bookingsResult.data ?? [])
    .filter(
      (row): row is UtilizationBookingInput =>
        filteredRoomIds.has(row.room_id) &&
        (row.status === "confirmed" || row.status === "admin_blocked"),
    );

  const timetables: UtilizationTimetableInput[] = (
    timetablesResult.data ?? []
  ).filter((row) => filteredRoomIds.has(row.room_id));

  const report = computeRoomUtilization({
    rooms: filteredRooms,
    bookings,
    timetables,
    from: params.from,
    to: params.to,
  });

  const dailySeries = computeDailyUtilizationSeries({
    rooms: filteredRooms,
    bookings,
    timetables,
    from: params.from,
    to: params.to,
  });

  return {
    data: { report, dailySeries, blocks },
    error: null,
  };
}

export type AdminBlockedRoomItem = {
  id: string;
  code: string;
  block: string;
  block_reason: string | null;
};

export type AdminRecentBookingItem = {
  id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: "confirmed" | "cancelled" | "admin_blocked";
  created_at: string;
  room_code: string;
  room_block: string;
};

export async function getAdminRecentActivity(limit = 6): Promise<{
  data: {
    blockedRooms: AdminBlockedRoomItem[];
    recentBookings: AdminRecentBookingItem[];
  } | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const [blockedResult, bookingsResult] = await Promise.all([
    supabase
      .from("rooms")
      .select("id,code,block,block_reason")
      .eq("is_blocked", true)
      .order("code")
      .limit(8),
    supabase
      .from("bookings")
      .select(
        "id,booking_date,start_time,end_time,status,created_at,room:rooms(code,block)",
      )
      .order("created_at", { ascending: false })
      .limit(limit),
  ]);

  if (blockedResult.error || bookingsResult.error) {
    return {
      data: null,
      error: "Unable to load recent administration activity.",
    };
  }

  const recentBookings: AdminRecentBookingItem[] = (
    bookingsResult.data ?? []
  ).map((row) => {
    const room = normalizeRelation(row.room);
    return {
      id: row.id,
      booking_date: row.booking_date,
      start_time: row.start_time,
      end_time: row.end_time,
      status: row.status as AdminRecentBookingItem["status"],
      created_at: row.created_at,
      room_code: room?.code ?? "Unknown",
      room_block: room?.block ?? "",
    };
  });

  return {
    data: {
      blockedRooms: blockedResult.data ?? [],
      recentBookings,
    },
    error: null,
  };
}
