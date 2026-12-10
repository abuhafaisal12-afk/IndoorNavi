import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoomByCode } from "@/lib/rooms/search";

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
  const facilities =
    room.facilities.length > 0 ? room.facilities.join(", ") : "Not provided";
  const timetablesBySemester = new Map<
    string,
    typeof room.timetables
  >();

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
        <p className="text-sm font-semibold uppercase tracking-widest text-sky-700">
          {room.block} · {room.floor?.name ?? "Floor unavailable"}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          {room.code}
        </h1>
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
              ([semester, timetables]) => (
                <div className="mt-5" key={semester}>
                  <h3 className="text-base font-semibold text-slate-800">
                    {semester}
                  </h3>
                  <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                    {timetables.map((timetable) => (
                      <li
                        className="min-w-0 rounded-lg border border-slate-200 p-4"
                        key={timetable.id}
                      >
                        <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm">
                          <span className="font-semibold text-slate-800">
                            {daysOfWeek[timetable.day_of_week - 1] ??
                              `Day ${timetable.day_of_week}`}
                          </span>
                          <span className="text-slate-600">
                            {timetable.start_time.slice(0, 5)} -{" "}
                            {timetable.end_time.slice(0, 5)}
                          </span>
                        </div>
                        <p className="mt-2 break-words font-medium text-slate-950">
                          {timetable.title ?? timetable.course_code}
                        </p>
                        {timetable.title ? (
                          <p className="mt-1 text-sm text-slate-600">
                            {timetable.course_code}
                          </p>
                        ) : null}
                        {timetable.lecturer ? (
                          <p className="mt-1 break-words text-sm text-slate-600">
                            Lecturer: {timetable.lecturer}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ),
            )
          )}
        </section>
      </article>
    </main>
  );
}
