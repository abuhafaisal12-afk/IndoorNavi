import { BookingWorkbench } from "@/components/booking/BookingWorkbench";
import { getOptionalShellUser } from "@/lib/auth/session";
import { getBookableRooms, getRoomScheduleById } from "@/lib/booking/queries";
import {
  getMinBookingDate,
  isValidDateString,
} from "@/lib/booking/validation";

type BookingsPageProps = {
  searchParams: Promise<{ room?: string; date?: string }>;
};

export default async function BookingsPage({
  searchParams,
}: BookingsPageProps) {
  const [{ room: requestedRoom, date: requestedDate }, user, roomsResult] =
    await Promise.all([
      searchParams,
      getOptionalShellUser(),
      getBookableRooms(),
    ]);
  const minDate = getMinBookingDate();
  const initialDate =
    requestedDate &&
    isValidDateString(requestedDate) &&
    requestedDate >= minDate
      ? requestedDate
      : minDate;

  if (roomsResult.error || !roomsResult.data) {
    throw new Error(roomsResult.error ?? "Unable to load rooms for booking.");
  }

  const rooms = roomsResult.data;
  const matchedRoom =
    rooms.find((room) => room.code === requestedRoom) ?? rooms[0] ?? null;

  const initialAvailability = matchedRoom
    ? await getRoomScheduleById(matchedRoom.id, initialDate)
    : { data: null, error: null };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
          4.0 Room Booking
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
          Booking Form
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">
          Choose an open slot between 08:00 and 22:00 at least 1 day in advance
          and submit your reservation.
        </p>
      </header>

      <BookingWorkbench
        applicantEmail={user?.email ?? ""}
        applicantName={user?.fullName ?? ""}
        initialBookings={initialAvailability.data?.bookings ?? []}
        initialDate={initialDate}
        initialRoomCode={matchedRoom?.code ?? ""}
        initialTimetables={initialAvailability.data?.timetables ?? []}
        minDate={minDate}
        rooms={rooms}
      />
    </div>
  );
}
