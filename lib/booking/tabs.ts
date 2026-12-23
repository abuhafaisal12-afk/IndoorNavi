export type BookingTabId = "upcoming" | "history" | "cancelled";

type PartitionableBooking = {
  status: string;
  booking_date: string;
  start_time: string;
};

export function partitionUserBookings<T extends PartitionableBooking>(
  bookings: readonly T[],
  todayDate: string,
): {
  upcoming: T[];
  history: T[];
  cancelled: T[];
} {
  const upcoming: T[] = [];
  const history: T[] = [];
  const cancelled: T[] = [];

  for (const booking of bookings) {
    if (booking.status === "confirmed") {
      if (booking.booking_date >= todayDate) {
        upcoming.push(booking);
      } else {
        history.push(booking);
      }
    } else {
      cancelled.push(booking);
    }
  }

  upcoming.sort((first, second) =>
    first.booking_date === second.booking_date
      ? first.start_time.localeCompare(second.start_time)
      : first.booking_date.localeCompare(second.booking_date),
  );

  return { upcoming, history, cancelled };
}
