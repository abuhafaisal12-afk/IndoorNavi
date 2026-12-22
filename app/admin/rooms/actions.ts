"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  createRoomSchema,
  parseCheckboxFlag,
  updateRoomSchema,
  type RoomFormState,
} from "@/lib/admin/validation";

function getStringField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function revalidateRoomPaths(codes: string[]) {
  revalidatePath("/admin");
  revalidatePath("/admin/rooms");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/utilization");
  revalidatePath("/search");
  revalidatePath("/bookings");

  for (const code of codes) {
    if (code) {
      revalidatePath(`/rooms/${code}`);
    }
  }
}

export async function createRoom(
  _previousState: RoomFormState,
  formData: FormData,
): Promise<RoomFormState> {
  await requireAdmin("/admin/rooms");

  const parsed = createRoomSchema.safeParse({
    code: getStringField(formData, "code"),
    nameMs: getStringField(formData, "nameMs"),
    nameEn: getStringField(formData, "nameEn"),
    floorId: getStringField(formData, "floorId"),
    roomType: getStringField(formData, "roomType"),
    capacity: getStringField(formData, "capacity"),
    facilities: getStringField(formData, "facilities"),
    isBookable: parseCheckboxFlag(getStringField(formData, "isBookable")),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      error: "Please fix the highlighted room details and try again.",
    };
  }

  const supabase = await createClient();
  const { data: floor, error: floorError } = await supabase
    .from("floors")
    .select("id,block")
    .eq("id", parsed.data.floorId)
    .maybeSingle();

  if (floorError) {
    return { error: "Unable to verify the selected floor. Please try again." };
  }

  if (!floor) {
    return {
      fieldErrors: { floorId: ["Selected block and floor was not found."] },
      error: "Selected block and floor was not found.",
    };
  }

  const { error: insertError } = await supabase.from("rooms").insert({
    code: parsed.data.code,
    name: parsed.data.nameMs,
    name_ms: parsed.data.nameMs,
    name_en: parsed.data.nameEn,
    block: floor.block,
    floor_id: floor.id,
    room_type: parsed.data.roomType,
    capacity: parsed.data.capacity,
    facilities: parsed.data.facilities,
    is_bookable: parsed.data.isBookable,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return {
        fieldErrors: {
          code: [`Room code "${parsed.data.code}" already exists.`],
        },
        error: `Room code "${parsed.data.code}" already exists.`,
      };
    }

    return { error: "Unable to create the room. Please try again." };
  }

  revalidateRoomPaths([parsed.data.code]);

  return {
    success: `Created room ${parsed.data.code} (${parsed.data.nameMs}).`,
  };
}

export async function updateRoom(
  _previousState: RoomFormState,
  formData: FormData,
): Promise<RoomFormState> {
  await requireAdmin("/admin/rooms");

  const parsed = updateRoomSchema.safeParse({
    roomId: getStringField(formData, "roomId"),
    code: getStringField(formData, "code"),
    nameMs: getStringField(formData, "nameMs"),
    nameEn: getStringField(formData, "nameEn"),
    floorId: getStringField(formData, "floorId"),
    roomType: getStringField(formData, "roomType"),
    capacity: getStringField(formData, "capacity"),
    facilities: getStringField(formData, "facilities"),
    isBookable: parseCheckboxFlag(getStringField(formData, "isBookable")),
  });

  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      error: "Please fix the highlighted room details and try again.",
    };
  }

  const supabase = await createClient();
  const [existingResult, floorResult] = await Promise.all([
    supabase
      .from("rooms")
      .select("id,code")
      .eq("id", parsed.data.roomId)
      .maybeSingle(),
    supabase
      .from("floors")
      .select("id,block")
      .eq("id", parsed.data.floorId)
      .maybeSingle(),
  ]);

  if (existingResult.error || floorResult.error) {
    return { error: "Unable to verify room or floor details. Please try again." };
  }

  if (!existingResult.data) {
    return { error: "The room you are trying to update was not found." };
  }

  if (!floorResult.data) {
    return {
      fieldErrors: { floorId: ["Selected block and floor was not found."] },
      error: "Selected block and floor was not found.",
    };
  }

  const { error: updateError } = await supabase
    .from("rooms")
    .update({
      code: parsed.data.code,
      name: parsed.data.nameMs,
      name_ms: parsed.data.nameMs,
      name_en: parsed.data.nameEn,
      block: floorResult.data.block,
      floor_id: floorResult.data.id,
      room_type: parsed.data.roomType,
      capacity: parsed.data.capacity,
      facilities: parsed.data.facilities,
      is_bookable: parsed.data.isBookable,
    })
    .eq("id", parsed.data.roomId);

  if (updateError) {
    if (updateError.code === "23505") {
      return {
        fieldErrors: {
          code: [`Room code "${parsed.data.code}" is already used by another room.`],
        },
        error: `Room code "${parsed.data.code}" is already used by another room.`,
      };
    }

    return { error: "Unable to save room changes. Please try again." };
  }

  revalidateRoomPaths([existingResult.data.code, parsed.data.code]);

  return {
    success: `Saved changes to ${parsed.data.code} (${parsed.data.nameMs}).`,
  };
}
