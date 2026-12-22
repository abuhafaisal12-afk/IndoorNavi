"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  buildCreateBookingSchema,
  cancelBookingSchema,
  formatTimeDisplay,
  getMinBookingDate,
  type BookingFormState,
  type CancelBookingState,
} from "@/lib/booking/validation";

function getStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function createBooking(
  _previousState: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const claims = await requireUser("/bookings");
  const minDate = getMinBookingDate();
  const schema = buildCreateBookingSchema(minDate);

  const parsed = schema.safeParse({
    roomCode: getStringField(formData, "roomCode"),
    bookingDate: getStringField(formData, "bookingDate"),
    startTime: getStringField(formData, "startTime"),
    endTime: getStringField(formData, "endTime"),
    purpose: getStringField(formData, "purpose"),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      error: "Please fix the highlighted booking details and try again.",
    };
  }

  const supabase = await createClient();
  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .select("id,code,name,name_ms,name_en,is_bookable,is_blocked,block_reason")
    .eq("code", parsed.data.roomCode)
    .maybeSingle();

  if (roomError) {
    return { error: "Unable to verify the selected room. Please try again." };
  }

  if (!room) {
    return {
      fieldErrors: { roomCode: ["Selected room was not found."] },
      error: "Selected room was not found.",
    };
  }

  if (!room.is_bookable) {
    return { error: "This room is not currently available for booking." };
  }

  if (room.is_blocked) {
    return {
      error: room.block_reason
        ? `This room is blocked: ${room.block_reason}`
        : "This room is currently blocked from booking.",
    };
  }

  const { data: inserted, error: insertError } = await supabase
    .from("bookings")
    .insert({
      room_id: room.id,
      user_id: claims.sub,
      booking_date: parsed.data.bookingDate,
      start_time: parsed.data.startTime,
      end_time: parsed.data.endTime,
      purpose: parsed.data.purpose,
      status: "confirmed",
    })
    .select("id,booking_date,start_time,end_time,purpose")
    .single();

  if (insertError) {
    if (insertError.code === "23P01") {
      return {
        error:
          "This room is already booked or blocked during part of the selected time. Choose another time slot.",
      };
    }

    if (insertError.code === "23514") {
      return {
        error:
          insertError.message ||
          "Your booking does not meet the operating hours or lead-time rules.",
      };
    }

    return { error: "Unable to complete your booking. Please try again." };
  }

  revalidatePath("/bookings");
  revalidatePath("/bookings/history");
  revalidatePath(`/rooms/${room.code}`);

  return {
    booking: {
      id: inserted.id,
      roomCode: room.code,
      roomName: room.name_ms ?? room.name ?? room.code,
      bookingDate: inserted.booking_date,
      startTime: formatTimeDisplay(inserted.start_time),
      endTime: formatTimeDisplay(inserted.end_time),
      purpose: inserted.purpose,
    },
  };
}

export async function cancelBooking(
  _previousState: CancelBookingState,
  formData: FormData,
): Promise<CancelBookingState> {
  const claims = await requireUser("/bookings/history");
  const parsed = cancelBookingSchema.safeParse({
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
    .eq("user_id", claims.sub)
    .eq("status", "confirmed")
    .select("id")
    .maybeSingle();

  if (error) {
    return { error: "Unable to cancel this booking. Please try again." };
  }

  if (!data) {
    return {
      error: "This booking could not be cancelled. It may already be cancelled.",
    };
  }

  revalidatePath("/bookings");
  revalidatePath("/bookings/history");

  return { cancelledId: data.id };
}
