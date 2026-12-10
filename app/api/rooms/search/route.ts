import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchRooms } from "@/lib/rooms/search";
import { tokenizeRoomQuery } from "@/lib/rooms/search-terms";

const querySchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine((query) => tokenizeRoomQuery(query).length <= 6);

export async function GET(request: NextRequest) {
  const parsedQuery = querySchema.safeParse(
    request.nextUrl.searchParams.get("q"),
  );

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: "Enter a search of up to six words and 100 characters." },
      { status: 400 },
    );
  }

  const result = await searchRooms(parsedQuery.data, 8);

  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }

  return NextResponse.json({ rooms: result.rooms });
}
