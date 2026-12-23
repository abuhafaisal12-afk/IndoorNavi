import Link from "next/link";
import { BookingList } from "@/components/booking/BookingList";
import { requireUser } from "@/lib/auth/session";
import { getUserBookings } from "@/lib/booking/queries";
import { getCampusDateString } from "@/lib/booking/validation";

export default async function BookingHistoryPage() {
  const claims = await requireUser("/bookings/history");
  const bookingsResult = await getUserBookings(claims.sub);

  if (bookingsResult.error || !bookingsResult.data) {
    throw new Error(
      bookingsResult.error ?? "Unable to load your booking history.",
    );
  }

  const todayDate = getCampusDateString();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
            4.4 Booking History
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
            My bookings
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Review upcoming reservations, past bookings, or cancel slots you no
            longer need.
          </p>
        </div>

        <Link
          className="fin-btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white"
          href="/bookings"
        >
          + New booking
        </Link>
      </header>

      <BookingList bookings={bookingsResult.data} todayDate={todayDate} />
    </div>
  );
}
