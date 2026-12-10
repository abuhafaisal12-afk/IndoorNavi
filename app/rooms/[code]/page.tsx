import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoomByCode } from "@/lib/rooms/search";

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
  const floor = Array.isArray(room.floor) ? room.floor[0] : room.floor;
  const facilities =
    room.facilities.length > 0 ? room.facilities.join(", ") : "Not provided";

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
          {room.block} · {floor?.name ?? "Floor unavailable"}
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

        <p className="mt-8 rounded-lg bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
          Timetable and live availability information has not been added yet.
        </p>
      </article>
    </main>
  );
}
