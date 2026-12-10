import Link from "next/link";
import { RoomSearchBox } from "@/components/search/RoomSearchBox";
import { searchRooms } from "@/lib/rooms/search";

type SearchPageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = Array.isArray(params.q) ? params.q[0] : params.q;
  const search = query ? await searchRooms(query) : null;

  return (
    <main className="mx-auto min-h-dvh max-w-4xl px-5 py-8 sm:py-12">
      <Link className="text-sm font-semibold text-sky-800" href="/">
        FIN
      </Link>
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950">
        Search rooms
      </h1>
      <p className="mt-2 leading-7 text-slate-600">
        Search by room code, Malay name, or English name.
      </p>
      <div className="mt-6">
        <RoomSearchBox
          initialQuery={query}
          placeholder="For example: MM1, Makmal Mikro, or Micro Lab"
        />
      </div>

      {search?.error ? (
        <p
          className="mt-6 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {search.error}
        </p>
      ) : null}

      {search && !search.error && search.rooms?.length === 0 ? (
        <p className="mt-8 rounded-lg bg-slate-100 px-4 py-5 text-slate-700">
          No rooms matched “{query}”. Try a room code or another name.
        </p>
      ) : null}

      {search?.rooms && search.rooms.length > 0 ? (
        <ul className="mt-8 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {search.rooms.map((room) => {
            const floor = Array.isArray(room.floor)
              ? room.floor[0]
              : room.floor;

            return (
              <li key={room.code}>
                <Link
                  className="block rounded-xl p-4 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-sky-700 sm:p-5"
                  href={`/rooms/${encodeURIComponent(room.code)}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h2 className="font-semibold text-slate-950">{room.code}</h2>
                    <span className="text-sm text-slate-600">
                      {room.room_type}
                    </span>
                  </div>
                  <p className="mt-2 text-slate-800">
                    {room.name_ms ?? room.name ?? "Name unavailable"}
                  </p>
                  {room.name_en ? (
                    <p className="mt-1 text-sm text-slate-600">
                      {room.name_en}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-slate-600">
                    {room.block} · {floor?.name ?? "Floor unavailable"}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}

      {!query ? (
        <p className="mt-8 text-sm text-slate-600">
          Room search is public; no account is required.
        </p>
      ) : null}
    </main>
  );
}
