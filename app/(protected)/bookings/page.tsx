import Link from "next/link";
import { BookingWorkbench } from "@/components/booking/BookingWorkbench";
import { getBookableRooms, getRoomAvailability } from "@/lib/booking/queries";
import { getMinBookingDate, isValidDateString } from "@/lib/booking/validation";

type BookingsPageProps = {
  searchParams: Promise<{ room?: string; date?: string }>;
};

export default async function BookingsPage({ searchParams }: BookingsPageProps) {
  const { room: requestedRoom, date: requestedDate } = await searchParams;
  const minDate = getMinBookingDate();
  const initialDate =
    requestedDate &&
    isValidDateString(requestedDate) &&
    requestedDate >= minDate
      ? requestedDate
      : minDate;

  const roomsResult = await getBookableRooms();
  if (roomsResult.error || !roomsResult.data) {
    throw new Error(roomsResult.error ?? "Unable to load rooms for booking.");
  }

  const rooms = roomsResult.data;
  const matchedRoom =
    rooms.find((room) => room.code === requestedRoom) ?? rooms[0] ?? null;

  const initialAvailability = matchedRoom
    ? await getRoomAvailability(matchedRoom.code, initialDate)
    : { data: null, error: null };

  return (
    <main className="mx-auto min-h-dvh max-w-5xl px-5 py-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link className="font-semibold text-sky-800 underline" href="/">
            FIN
          </Link>
          <Link className="font-semibold text-sky-800 underline" href="/search">
            Room search
          </Link>
          <Link
            className="font-semibold text-sky-800 underline"
            href="/account"
          >
            Account
          </Link>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          href="/bookings/history"
        >
          My booking history
        </Link>
      </header>

      <div className="mt-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          4.0 Room Booking
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Book a room
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Check recorded bookings and reserve a room at least 1 day in advance
          between 08:00 and 22:00.
        </p>
      </div>

      <div className="mt-8">
        <BookingWorkbench
          initialBookings={initialAvailability.data?.bookings ?? []}
          initialDate={initialDate}
          initialRoomCode={matchedRoom?.code ?? ""}
          initialTimetables={initialAvailability.data?.timetables ?? []}
          minDate={minDate}
          rooms={rooms}
        />
      </div>
    </main>
  );
}
