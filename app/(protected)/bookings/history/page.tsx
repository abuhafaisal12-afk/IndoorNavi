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
    <main className="mx-auto min-h-dvh max-w-3xl px-5 py-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <Link className="font-semibold text-sky-800 underline" href="/">
            FIN
          </Link>
          <Link
            className="font-semibold text-sky-800 underline"
            href="/bookings"
          >
            Book a room
          </Link>
          <Link
            className="font-semibold text-sky-800 underline"
            href="/account"
          >
            Account
          </Link>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
          href="/bookings"
        >
          New booking
        </Link>
      </header>

      <div className="mt-6">
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          4.4 Booking History
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
          Your bookings
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Review upcoming reservations or cancel confirmed bookings you no
          longer need.
        </p>
      </div>

      <div className="mt-8">
        <BookingList bookings={bookingsResult.data} todayDate={todayDate} />
      </div>
    </main>
  );
}
