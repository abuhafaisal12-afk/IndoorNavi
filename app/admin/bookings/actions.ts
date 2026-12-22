"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatTimeDisplay } from "@/lib/booking/validation";
import {
  adminCancelBookingSchema,
  createAdminTimeBlockSchema,
  parseCheckboxFlag,
  updateRoomBlockSchema,
  type AdminCancelBookingState,
  type AdminTimeBlockState,
  type RoomBlockActionState,
} from "@/lib/admin/validation";

function getStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function revalidateBookingAdminPaths(roomCode?: string | null) {
  revalidatePath("/admin");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/utilization");
  revalidatePath("/bookings");
  revalidatePath("/bookings/history");

  if (roomCode) {
    revalidatePath(`/rooms/${roomCode}`);
  }
}

export async function updateRoomBlock(
  _previousState: RoomBlockActionState,
  formData: FormData,
): Promise<RoomBlockActionState> {
  await requireAdmin("/admin/bookings");

  const parsed = updateRoomBlockSchema.safeParse({
    roomId: getStringField(formData, "roomId"),
    isBlocked: parseCheckboxFlag(getStringField(formData, "isBlocked")),
    blockReason: getStringField(formData, "blockReason"),
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Invalid room blocking details. Please try again.",
    };
  }

  const supabase = await createClient();
  const { data: room, error: updateError } = await supabase
    .from("rooms")
    .update({
      is_blocked: parsed.data.isBlocked,
      block_reason: parsed.data.isBlocked ? parsed.data.blockReason : null,
    })
    .eq("id", parsed.data.roomId)
    .select("id,code,is_blocked,block_reason")
    .maybeSingle();

  if (updateError) {
    return { error: "Unable to update room block status. Please try again." };
  }

  if (!room) {
    return { error: "Selected room was not found." };
  }

  revalidateBookingAdminPaths(room.code);

  return {
    roomId: room.id,
    success: room.is_blocked
      ? `Blocked ${room.code}${room.block_reason ? `: ${room.block_reason}` : "."}`
      : `Unblocked ${room.code}. Room bookings follow its bookable setting.`,
  };
}

export async function createAdminTimeBlock(
  _previousState: AdminTimeBlockState,
  formData: FormData,
): Promise<AdminTimeBlockState> {
  await requireAdmin("/admin/bookings");

  const parsed = createAdminTimeBlockSchema.safeParse({
    roomId: getStringField(formData, "roomId"),
    bookingDate: getStringField(formData, "bookingDate"),
    startTime: getStringField(formData, "startTime"),
    endTime: getStringField(formData, "endTime"),
    reason: getStringField(formData, "reason"),
    forceOverride: parseCheckboxFlag(getStringField(formData, "forceOverride")),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      error: "Please fix the highlighted time-block details and try again.",
    };
  }

  const supabase = await createClient();
  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .select("id,code")
    .eq("id", parsed.data.roomId)
    .maybeSingle();

  if (roomError) {
    return { error: "Unable to verify the selected room. Please try again." };
  }

  if (!room) {
    return {
      fieldErrors: { roomId: ["Selected room was not found."] },
      error: "Selected room was not found.",
    };
  }

  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "admin_block_room_slot",
    {
      p_room_id: parsed.data.roomId,
      p_booking_date: parsed.data.bookingDate,
      p_start_time: parsed.data.startTime,
      p_end_time: parsed.data.endTime,
      p_reason: parsed.data.reason,
      p_force_override: parsed.data.forceOverride,
    },
  );

  if (rpcError) {
    if (
      rpcError.code === "23P01" ||
      rpcError.code === "23514" ||
      rpcError.code === "23503"
    ) {
      return {
        error:
          rpcError.message ||
          "This time block conflicts with an existing reservation.",
      };
    }

    return { error: "Unable to apply admin time block. Please try again." };
  }

  const firstRow = Array.isArray(rpcData) ? rpcData[0] : rpcData;
  const overriddenCount =
    typeof firstRow?.overridden_count === "number"
      ? firstRow.overridden_count
      : 0;

  revalidateBookingAdminPaths(room.code);

  const rangeLabel = `${formatTimeDisplay(parsed.data.startTime)} – ${formatTimeDisplay(parsed.data.endTime)}`;
  const overrideNote =
    overriddenCount > 0
      ? ` Overrode and cancelled ${overriddenCount} conflicting booking${overriddenCount === 1 ? "" : "s"}.`
      : "";

  return {
    overriddenCount,
    success: `Blocked ${room.code} on ${parsed.data.bookingDate} (${rangeLabel}).${overrideNote}`,
  };
}

export async function adminCancelBooking(
  _previousState: AdminCancelBookingState,
  formData: FormData,
): Promise<AdminCancelBookingState> {
  await requireAdmin("/admin/bookings");

  const parsed = adminCancelBookingSchema.safeParse({
    bookingId: getStringField(formData, "bookingId"),
  });

  if (!parsed.success) {
    return { error: "Invalid booking selected." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .update({ status: "cancelled" })
    .eq("id", parsed.data.bookingId)
    .neq("status", "cancelled")
    .select("id,room:rooms(code)")
    .maybeSingle();

  if (error) {
    return { error: "Unable to cancel this entry. Please try again." };
  }

  if (!data) {
    return { error: "This entry is already cancelled or was not found." };
  }

  const roomRelation = Array.isArray(data.room) ? data.room[0] : data.room;
  revalidateBookingAdminPaths(roomRelation?.code ?? null);

  return { cancelledId: data.id };
}
