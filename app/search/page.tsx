import { SearchExplorer } from "@/components/search/SearchExplorer";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser } from "@/lib/auth/session";
import { getRoomAvailability } from "@/lib/booking/queries";
import { getMinBookingDate } from "@/lib/booking/validation";
import { listDirectoryRooms } from "@/lib/rooms/search";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const [params, user] = await Promise.all([
    searchParams,
    getOptionalShellUser(),
  ]);
  const query = Array.isArray(params.q) ? params.q[0] : params.q;
  const minDate = getMinBookingDate();

  const directory = await listDirectoryRooms(query);
  const rooms = directory.rooms ?? [];
  const firstRoom = rooms[0] ?? null;

  const initialSchedule = firstRoom
    ? await getRoomAvailability(firstRoom.code, minDate)
    : { data: null, error: null };

  return (
    <AppSidebarShell user={user}>
      {directory.error ? (
        <p
          className="mb-6 rounded-2xl border border-rose-400/40 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
          role="alert"
        >
          {directory.error}
        </p>
      ) : null}

      <SearchExplorer
        initialBookings={initialSchedule.data?.bookings ?? []}
        initialQuery={query ?? ""}
        initialSelectedCode={firstRoom?.code ?? null}
        initialTimetables={initialSchedule.data?.timetables ?? []}
        minDate={minDate}
        rooms={rooms}
      />
    </AppSidebarShell>
  );
}
