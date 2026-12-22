import Link from "next/link";
import { notFound } from "next/navigation";
import { RoomAvailabilityPanel } from "@/components/booking/RoomAvailabilityPanel";
import { getRoomAvailability } from "@/lib/booking/queries";
import { getMinBookingDate } from "@/lib/booking/validation";
import { getRoomByCode } from "@/lib/rooms/search";
import { buildWeeklyTimetableMatrix } from "@/lib/rooms/timetable-matrix";
import { createClient } from "@/lib/supabase/server";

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
  const result = await getRoomByCode(code);

  if (result.error) {
    throw new Error("Unable to load room information.");
  }

  if (!result.data) {
    notFound();
  }

  const room = result.data;
  const minDate = getMinBookingDate();
  const supabase = await createClient();
  const [availabilityResult, claimsResult] = await Promise.all([
    getRoomAvailability(room.code, minDate),
    supabase.auth.getClaims(),
  ]);
  const isSignedIn =
    !claimsResult.error && typeof claimsResult.data?.claims?.sub === "string";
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
    <main className="mx-auto min-h-dvh max-w-3xl px-5 py-8 sm:py-12">
      <Link
        className="text-sm font-semibold text-sky-800 underline"
        href="/search"
      >
        Back to room search
      </Link>
      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
              {room.block} · {room.floor?.name ?? "Floor unavailable"}
            </p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
              {room.code}
            </h1>
          </div>
          <Link
            className="min-h-11 inline-flex items-center justify-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
            href={`/navigate?dest=${encodeURIComponent(room.code)}`}
          >
            Navigate here
          </Link>
        </div>
        <p className="mt-3 text-lg text-slate-800">
          {room.name_ms ?? room.name ?? "Name unavailable"}
        </p>
        {room.name_en ? (
          <p className="mt-1 text-slate-600">{room.name_en}</p>
        ) : null}

        <dl className="mt-8 grid gap-5 border-t border-slate-200 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-medium text-slate-600">Room type</dt>
            <dd className="mt-1 text-slate-950">{room.room_type}</dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-slate-600">Capacity</dt>
            <dd className="mt-1 text-slate-950">
              {room.capacity ?? "Not provided"}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-slate-600">Facilities</dt>
            <dd className="mt-1 text-slate-950">{facilities}</dd>
          </div>
        </dl>

        <section className="mt-8 border-t border-slate-200 pt-6">
          <h2 className="text-xl font-semibold text-slate-950">Timetable</h2>
          {timetablesBySemester.size === 0 ? (
            <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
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
                  <div className="mt-5" key={semester}>
                    <h3 className="text-base font-semibold text-slate-800">
                      {semester}
                    </h3>
                    <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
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
                              <tr className="h-16" key={slot}>
                                <th
                                  className="whitespace-nowrap border border-slate-200 bg-slate-50 px-3 py-2 font-medium text-slate-700"
                                  scope="row"
                                >
                                  {timeSlot}
                                </th>
                                {visibleDays.map((day) => {
                                  if (coveredSlotsByDay.get(day)?.has(slot)) {
                                    return null;
                                  }

                                  const block = blocksByDay.get(day)?.get(slot);

                                  if (!block) {
                                    return (
                                      <td
                                        aria-label={`${daysOfWeek[day - 1]} ${timeSlot}: no scheduled class`}
                                        className="border border-slate-200 bg-slate-50"
                                        key={day}
                                      />
                                    );
                                  }

                                  return (
                                    <td
                                      className="border border-slate-200 bg-sky-50 px-3 py-2 align-top"
                                      key={day}
                                      rowSpan={block.endSlot - slot}
                                    >
                                      <div className="space-y-3">
                                        {block.timetables.map((timetable) => (
                                          <div key={timetable.id}>
                                            <p className="break-words font-semibold text-slate-950">
                                              {timetable.course_code}
                                            </p>
                                            {timetable.title ? (
                                              <p className="mt-1 break-words text-slate-700">
                                                {timetable.title}
                                              </p>
                                            ) : null}
                                            <p className="mt-1 break-words text-slate-600">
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
    </main>
  );
}
