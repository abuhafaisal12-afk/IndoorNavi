import Link from "next/link";
import { notFound } from "next/navigation";
import { RoomAvailabilityPanel } from "@/components/booking/RoomAvailabilityPanel";
import { RoomTypeThumbnail } from "@/components/rooms/RoomTypeThumbnail";
import { AppSidebarShell } from "@/components/shell/AppSidebarShell";
import { getOptionalShellUser } from "@/lib/auth/session";
import { getRoomScheduleById } from "@/lib/booking/queries";
import { getMinBookingDate } from "@/lib/booking/validation";
import { getRoomByCode } from "@/lib/rooms/search";
import { buildWeeklyTimetableMatrix } from "@/lib/rooms/timetable-matrix";

const daysOfWeek = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

type RoomPageProps = {
  params: Promise<{ code: string }>;
};

export default async function RoomPage({ params }: RoomPageProps) {
  const { code } = await params;
  const [user, result] = await Promise.all([
    getOptionalShellUser(),
    getRoomByCode(code),
  ]);

  if (result.error) {
    throw new Error("Unable to load room information.");
  }

  if (!result.data) {
    notFound();
  }

  const room = result.data;
  const minDate = getMinBookingDate();
  const availabilityResult = await getRoomScheduleById(room.id, minDate);
  const isSignedIn = Boolean(user);
  const facilities =
    room.facilities.length > 0 ? room.facilities.join(", ") : "Not provided";
  const timetablesBySemester = new Map<string, typeof room.timetables>();

  for (const timetable of room.timetables) {
    const semester = timetable.semester ?? "Semester not specified";
    const semesterTimetables = timetablesBySemester.get(semester) ?? [];
    semesterTimetables.push(timetable);
    timetablesBySemester.set(semester, semesterTimetables);
  }

  return (
    <AppSidebarShell user={user}>
      <div className="space-y-6">
        <Link
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-white"
          href="/search"
        >
          <span aria-hidden="true">←</span> Back to Find a room
        </Link>

        <article className="space-y-6 rounded-3xl border border-white/12 bg-[#171422]/90 p-5 shadow-xl sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <RoomTypeThumbnail
                block={room.block}
                code={room.code}
                roomType={room.room_type}
                size="md"
              />
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-violet-300 uppercase">
                  {room.block} · {room.floor?.name ?? "Floor unavailable"}
                </p>
                <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
                  {room.code}
                </h1>
                <p className="mt-1.5 text-base font-medium text-slate-200">
                  {room.name_ms ?? room.name ?? "Name unavailable"}
                </p>
                {room.name_en ? (
                  <p className="mt-0.5 text-sm text-slate-400">
                    {room.name_en}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link
                className="fin-btn-primary inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white"
                href={`/navigate?dest=${encodeURIComponent(room.code)}`}
              >
                Navigate here
              </Link>
              {room.is_bookable && !room.is_blocked ? (
                <Link
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20"
                  href={
                    isSignedIn
                      ? `/bookings?room=${encodeURIComponent(room.code)}&date=${encodeURIComponent(minDate)}`
                      : `/login?next=${encodeURIComponent(`/bookings?room=${room.code}&date=${minDate}`)}`
                  }
                >
                  {isSignedIn ? "Book this room" : "Sign in to book"}
                </Link>
              ) : null}
            </div>
          </div>

          <dl className="grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Room type
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {room.room_type}
              </dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Capacity
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {room.capacity ?? "Not provided"}
              </dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Facilities
              </dt>
              <dd className="mt-1 text-sm font-semibold text-white">
                {facilities}
              </dd>
            </div>
          </dl>

          <section className="border-t border-white/10 pt-6">
            <h2 className="text-xl font-semibold text-white">
              Weekly Timetable
            </h2>
            {timetablesBySemester.size === 0 ? (
              <p className="mt-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm leading-6 text-slate-300">
                No timetable information has been provided for this room.
              </p>
            ) : (
              [...timetablesBySemester.entries()].map(
                ([semester, timetables]) => {
                  const {
                    days: visibleDays,
                    blocksByDay,
                    coveredSlotsByDay,
                  } = buildWeeklyTimetableMatrix(timetables);

                  return (
                    <div className="mt-4" key={semester}>
                      <h3 className="text-sm font-semibold text-violet-300">
                        {semester}
                      </h3>
                      <div className="mt-3 overflow-x-auto rounded-2xl bg-white p-1 text-slate-950 shadow-lg">
                        <table className="w-full min-w-[52rem] border-collapse text-left text-sm">
                          <caption className="sr-only">
                            {semester} weekly timetable
                          </caption>
                          <thead className="bg-slate-50 text-slate-600">
                            <tr>
                              <th
                                className="whitespace-nowrap border border-slate-200 px-3 py-3 font-semibold"
                                scope="col"
                              >
                                Time
                              </th>
                              {visibleDays.map((day) => (
                                <th
                                  className="border border-slate-200 px-3 py-3 font-semibold"
                                  key={day}
                                  scope="col"
                                >
                                  {daysOfWeek[day - 1]}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="text-slate-800">
                            {Array.from({ length: 13 }, (_, slot) => {
                              const startHour = slot + 8;
                              const endHour = startHour + 1;
                              const timeSlot = `${String(startHour).padStart(2, "0")}:00 - ${String(endHour).padStart(2, "0")}:00`;

                              return (
                                <tr className="h-14" key={slot}>
                                  <th
                                    className="whitespace-nowrap border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-medium text-slate-700"
                                    scope="row"
                                  >
                                    {timeSlot}
                                  </th>
                                  {visibleDays.map((day) => {
                                    if (
                                      coveredSlotsByDay.get(day)?.has(slot)
                                    ) {
                                      return null;
                                    }

                                    const block = blocksByDay
                                      .get(day)
                                      ?.get(slot);

                                    if (!block) {
                                      return (
                                        <td
                                          aria-label={`${daysOfWeek[day - 1]} ${timeSlot}: no scheduled class`}
                                          className="border border-slate-200 bg-white"
                                          key={day}
                                        />
                                      );
                                    }

                                    return (
                                      <td
                                        className="border border-slate-200 bg-violet-50 px-3 py-2 align-top"
                                        key={day}
                                        rowSpan={block.endSlot - slot}
                                      >
                                        <div className="space-y-2.5">
                                          {block.timetables.map((timetable) => (
                                            <div key={timetable.id}>
                                              <p className="break-words font-semibold text-violet-950">
                                                {timetable.course_code}
                                              </p>
                                              {timetable.title ? (
                                                <p className="mt-0.5 break-words text-xs text-slate-700">
                                                  {timetable.title}
                                                </p>
                                              ) : null}
                                              <p className="mt-0.5 break-words text-xs text-slate-500">
                                                {timetable.lecturer ?? "—"}
                                              </p>
                                            </div>
                                          ))}
                                        </div>
                                      </td>
                                    );
                                  })}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                },
              )
            )}
          </section>

          <RoomAvailabilityPanel
            blockReason={room.block_reason}
            initialBookings={availabilityResult.data?.bookings ?? []}
            initialDate={minDate}
            initialTimetables={availabilityResult.data?.timetables ?? []}
            isBookable={room.is_bookable}
            isBlocked={room.is_blocked}
            isSignedIn={isSignedIn}
            minDate={minDate}
            roomCode={room.code}
            roomId={room.id}
          />
        </article>
      </div>
    </AppSidebarShell>
  );
}
