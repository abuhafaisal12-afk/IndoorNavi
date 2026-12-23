import { AdminBookingsManager } from "@/components/admin/AdminBookingsManager";
import { getAdminBookingsData } from "@/lib/admin/queries";
import { getCampusDateString } from "@/lib/booking/validation";

export default async function AdminBookingsPage() {
  const result = await getAdminBookingsData();

  if (result.error || !result.data) {
    throw new Error(
      result.error ?? "Unable to load bookings and room blocking controls.",
    );
  }

  const todayDate = getCampusDateString();

  return (
    <div className="space-y-6">
      <section>
        <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
          5.3 Booking Override &amp; Room Blocking
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
          Manage bookings &amp; blocks
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-300">
          Block entire rooms for maintenance, reserve admin time blocks with
          optional atomic override of conflicting user bookings, or cancel any
          reservation.
        </p>
      </section>

      <AdminBookingsManager
        bookings={result.data.bookings}
        rooms={result.data.rooms}
        todayDate={todayDate}
      />
    </div>
  );
}
