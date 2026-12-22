"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { createRoom, updateRoom } from "@/app/admin/rooms/actions";
import type { AdminFloorOption, AdminRoomRecord } from "@/lib/admin/queries";
import type { RoomFormState } from "@/lib/admin/validation";

type AdminRoomsManagerProps = {
  rooms: AdminRoomRecord[];
  floors: AdminFloorOption[];
};

const initialFormState: RoomFormState = {};

type RoomEditorFormProps = {
  mode: "create" | "edit";
  room: AdminRoomRecord | null;
  floors: AdminFloorOption[];
  roomTypeSuggestions: string[];
  onSwitchToCreate: () => void;
};

function RoomEditorForm({
  mode,
  room,
  floors,
  roomTypeSuggestions,
  onSwitchToCreate,
}: RoomEditorFormProps) {
  const action = mode === "create" ? createRoom : updateRoom;
  const [state, formAction, pending] = useActionState(action, initialFormState);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold text-slate-950">
            {mode === "create" ? "Add new room" : `Edit ${room?.code ?? "room"}`}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {mode === "create"
              ? "Add a confirmed room to the bilingual directory."
              : "Changes immediately update public search, room details, and booking eligibility."}
          </p>
        </div>
        {mode === "edit" ? (
          <button
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            onClick={onSwitchToCreate}
            type="button"
          >
            + Add new room
          </button>
        ) : null}
      </div>

      {state.success ? (
        <p
          className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
          role="status"
        >
          {state.success}
        </p>
      ) : null}

      {state.error ? (
        <p
          className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          role="alert"
        >
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-5 space-y-4">
        {mode === "edit" && room ? (
          <input name="roomId" type="hidden" value={room.id} />
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="room-code"
            >
              Room code
            </label>
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base uppercase text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              defaultValue={room?.code ?? ""}
              id="room-code"
              maxLength={40}
              name="code"
              placeholder="e.g. BK3"
              required
              type="text"
            />
            {state.fieldErrors?.code?.[0] ? (
              <p className="mt-1 text-xs text-rose-700">
                {state.fieldErrors.code[0]}
              </p>
            ) : null}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="room-floor"
            >
              Block &amp; floor
            </label>
            <select
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              defaultValue={room?.floor_id ?? floors[0]?.id ?? ""}
              id="room-floor"
              name="floorId"
              required
            >
              {floors.map((floor) => (
                <option key={floor.id} value={floor.id}>
                  {floor.block} · {floor.name ?? `Level ${floor.level}`} (Level{" "}
                  {floor.level})
                </option>
              ))}
            </select>
            {state.fieldErrors?.floorId?.[0] ? (
              <p className="mt-1 text-xs text-rose-700">
                {state.fieldErrors.floorId[0]}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            className="mb-1.5 block text-sm font-medium text-slate-800"
            htmlFor="room-name-ms"
          >
            Malay name (primary)
          </label>
          <input
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            defaultValue={room?.name_ms ?? room?.name ?? ""}
            id="room-name-ms"
            maxLength={160}
            name="nameMs"
            placeholder="e.g. Bilik Kuliah 3"
            required
            type="text"
          />
          {state.fieldErrors?.nameMs?.[0] ? (
            <p className="mt-1 text-xs text-rose-700">
              {state.fieldErrors.nameMs[0]}
            </p>
          ) : null}
        </div>

        <div>
          <label
            className="mb-1.5 block text-sm font-medium text-slate-800"
            htmlFor="room-name-en"
          >
            English name (optional)
          </label>
          <input
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            defaultValue={room?.name_en ?? ""}
            id="room-name-en"
            maxLength={160}
            name="nameEn"
            placeholder="e.g. Lecture Room 3"
            type="text"
          />
          {state.fieldErrors?.nameEn?.[0] ? (
            <p className="mt-1 text-xs text-rose-700">
              {state.fieldErrors.nameEn[0]}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="room-type"
            >
              Room type
            </label>
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              defaultValue={room?.room_type ?? ""}
              id="room-type"
              list="admin-room-type-suggestions"
              maxLength={80}
              name="roomType"
              placeholder="e.g. Discussion Room"
              required
              type="text"
            />
            <datalist id="admin-room-type-suggestions">
              {roomTypeSuggestions.map((type) => (
                <option key={type} value={type} />
              ))}
            </datalist>
            {state.fieldErrors?.roomType?.[0] ? (
              <p className="mt-1 text-xs text-rose-700">
                {state.fieldErrors.roomType[0]}
              </p>
            ) : null}
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="room-capacity"
            >
              Capacity (optional)
            </label>
            <input
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              defaultValue={room?.capacity ?? ""}
              id="room-capacity"
              inputMode="numeric"
              min={1}
              max={2000}
              name="capacity"
              placeholder="Leave blank if unverified"
              type="number"
            />
            {state.fieldErrors?.capacity?.[0] ? (
              <p className="mt-1 text-xs text-rose-700">
                {state.fieldErrors.capacity[0]}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            className="mb-1.5 block text-sm font-medium text-slate-800"
            htmlFor="room-facilities"
          >
            Facilities (comma-separated, optional)
          </label>
          <textarea
            className="min-h-20 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            defaultValue={room?.facilities.join(", ") ?? ""}
            id="room-facilities"
            name="facilities"
            placeholder="e.g. Projector, Whiteboard, Air-conditioning"
            rows={2}
          />
          {state.fieldErrors?.facilities?.[0] ? (
            <p className="mt-1 text-xs text-rose-700">
              {state.fieldErrors.facilities[0]}
            </p>
          ) : null}
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800">
          <input
            className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-500"
            defaultChecked={room ? room.is_bookable : true}
            name="isBookable"
            type="checkbox"
            value="true"
          />
          <span>Allow students and lecturers to book this room</span>
        </label>

        <button
          className="min-h-12 w-full rounded-lg bg-sky-700 px-4 text-base font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending
            ? mode === "create"
              ? "Creating room..."
              : "Saving changes..."
            : mode === "create"
              ? "Create room"
              : "Save room changes"}
        </button>

        <p className="text-xs leading-5 text-slate-500">
          Rooms are kept in the directory to preserve booking and timetable
          history. To take a room out of service, disable booking above or block
          it in{" "}
          <Link className="font-medium text-sky-800 underline" href="/admin/bookings">
            5.3 Bookings &amp; Blocks
          </Link>
          .
        </p>
      </form>
    </section>
  );
}

export function AdminRoomsManager({ rooms, floors }: AdminRoomsManagerProps) {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [blockFilter, setBlockFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "bookable" | "not_bookable" | "blocked"
  >("all");

  const blocks = useMemo(
    () => [...new Set(rooms.map((room) => room.block))].sort(),
    [rooms],
  );

  const roomTypeSuggestions = useMemo(() => {
    const defaults = [
      "Lecture Room",
      "Lecture Hall",
      "Tutorial Room",
      "Lab",
      "Research Lab",
      "Discussion Room",
      "Seminar Room",
      "Meeting Room",
      "Lounge",
      "Office",
      "Facility",
      "Prayer Room",
    ];
    return [...new Set([...defaults, ...rooms.map((r) => r.room_type)])].sort();
  }, [rooms]);

  const selectedRoom = useMemo(
    () => rooms.find((room) => room.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  );

  const filteredRooms = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return rooms.filter((room) => {
      if (blockFilter !== "all" && room.block !== blockFilter) {
        return false;
      }
      if (statusFilter === "bookable" && !room.is_bookable) {
        return false;
      }
      if (statusFilter === "not_bookable" && room.is_bookable) {
        return false;
      }
      if (statusFilter === "blocked" && !room.is_blocked) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        room.code,
        room.name_ms ?? "",
        room.name_en ?? "",
        room.name ?? "",
        room.room_type,
        room.floor?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [rooms, searchTerm, blockFilter, statusFilter]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <RoomEditorForm
          floors={floors}
          key={selectedRoom ? `edit-${selectedRoom.id}` : "create-room"}
          mode={selectedRoom ? "edit" : "create"}
          onSwitchToCreate={() => setSelectedRoomId(null)}
          room={selectedRoom}
          roomTypeSuggestions={roomTypeSuggestions}
        />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              Directory rooms ({filteredRooms.length} of {rooms.length})
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a room to edit its details or booking eligibility.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            aria-label="Filter rooms"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search code, name, type..."
            type="search"
            value={searchTerm}
          />
          <select
            aria-label="Filter by block"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            onChange={(event) => setBlockFilter(event.target.value)}
            value={blockFilter}
          >
            <option value="all">All blocks</option>
            {blocks.map((block) => (
              <option key={block} value={block}>
                {block}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by booking status"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | "all"
                  | "bookable"
                  | "not_bookable"
                  | "blocked",
              )
            }
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="bookable">Bookable</option>
            <option value="not_bookable">Not bookable</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        {filteredRooms.length === 0 ? (
          <p className="mt-5 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            No rooms match the current filter.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
            {filteredRooms.map((room) => {
              const isSelected = selectedRoom?.id === room.id;

              return (
                <li
                  className={
                    isSelected
                      ? "-mx-3 rounded-xl bg-sky-50/70 px-3 py-4"
                      : "py-4"
                  }
                  key={room.id}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-slate-950">
                          {room.code}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {room.room_type}
                        </span>
                        {room.is_blocked ? (
                          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                            Blocked
                          </span>
                        ) : room.is_bookable ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            Bookable
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                            Not bookable
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {room.name_ms ?? room.name ?? "Unnamed"}
                      </p>
                      {room.name_en ? (
                        <p className="text-xs text-slate-600">{room.name_en}</p>
                      ) : null}
                      <p className="mt-1.5 text-xs text-slate-500">
                        {room.block} · {room.floor?.name ?? "Floor unavailable"}{" "}
                        · Capacity: {room.capacity ?? "Not provided"}
                        {room.facilities.length > 0
                          ? ` · Facilities: ${room.facilities.join(", ")}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                        href={`/rooms/${encodeURIComponent(room.code)}`}
                      >
                        View
                      </Link>
                      <button
                        className={
                          isSelected
                            ? "min-h-11 rounded-lg bg-sky-700 px-3 text-xs font-semibold text-white"
                            : "min-h-11 rounded-lg border border-sky-300 bg-sky-50 px-3 text-xs font-semibold text-sky-900 hover:bg-sky-100"
                        }
                        onClick={() => setSelectedRoomId(room.id)}
                        type="button"
                      >
                        {isSelected ? "Editing" : "Edit"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
