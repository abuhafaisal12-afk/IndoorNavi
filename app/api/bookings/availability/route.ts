import { NextResponse } from "next/server";
import { getRoomAvailability } from "@/lib/booking/queries";
import { availabilityQuerySchema } from "@/lib/booking/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    roomCode: searchParams.get("roomCode") ?? "",
    date: searchParams.get("date") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid roomCode and date (YYYY-MM-DD)." },
      { status: 400 },
    );
  }

  const result = await getRoomAvailability(
    parsed.data.roomCode,
    parsed.data.date,
  );

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  if (!result.data) {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }

  return NextResponse.json(result.data, {
    headers: { "Cache-Control": "no-store" },
  });
}
