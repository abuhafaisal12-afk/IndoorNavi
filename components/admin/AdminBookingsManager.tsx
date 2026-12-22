"use client";

import { useActionState, useMemo, useState } from "react";
import {
  adminCancelBooking,
  createAdminTimeBlock,
  updateRoomBlock,
} from "@/app/admin/bookings/actions";
import type { AdminBookingRecord, AdminRoomRecord } from "@/lib/admin/queries";
import { formatTimeDisplay } from "@/lib/booking/validation";
import type {
  AdminCancelBookingState,
  AdminTimeBlockState,
  RoomBlockActionState,
} from "@/lib/admin/validation";

type AdminBookingsManagerProps = {
  bookings: AdminBookingRecord[];
  rooms: AdminRoomRecord[];
  todayDate: string;
};

const initialBlockState: RoomBlockActionState = {};
const initialTimeBlockState: AdminTimeBlockState = {};
const initialCancelState: AdminCancelBookingState = {};

function AdminCancelButton({
  bookingId,
  label,
}: {
  bookingId: string;
  label: string;
}) {
  const [state, formAction, pending] = useActionState(
    adminCancelBooking,
    initialCancelState,
  );

  return (
    <div className="flex flex-col items-end gap-1">
      <form action={formAction}>
        <input name="bookingId" type="hidden" value={bookingId} />
        <button
          className="min-h-11 rounded-lg border border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Updating..." : label}
        </button>
      </form>
      {state.error ? (
        <p className="text-xs text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

function QuickUnblockButton({ room }: { room: AdminRoomRecord }) {
  const [state, formAction, pending] = useActionState(
    updateRoomBlock,
    initialBlockState,
  );

  return (
    <div className="flex flex-col items-end gap-1">
      <form action={formAction}>
        <input name="roomId" type="hidden" value={room.id} />
        <input name="isBlocked" type="hidden" value="false" />
        <input name="blockReason" type="hidden" value="" />
        <button
          className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Unblocking..." : "Unblock"}
        </button>
      </form>
      {state.error ? (
        <p className="text-xs text-rose-700" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

function statusBadge(status: AdminBookingRecord["status"]) {
  if (status === "confirmed") {
    return (
      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        Confirmed
      </span>
    );
  }
  if (status === "admin_blocked") {
    return (
      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
        Admin block
      </span>
    );
  }
  return (
    <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
      Cancelled
    </span>
  );
}

export function AdminBookingsManager({
  bookings,
  rooms,
  todayDate,
}: AdminBookingsManagerProps) {
  const [timeBlockState, timeBlockAction, timeBlockPending] = useActionState(
    createAdminTimeBlock,
    initialTimeBlockState,
  );
  const [roomBlockState, roomBlockAction, roomBlockPending] = useActionState(
    updateRoomBlock,
    initialBlockState,
  );

  const [selectedBlockRoomId, setSelectedBlockRoomId] = useState(
    rooms[0]?.id ?? "",
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | "confirmed" | "admin_blocked" | "cancelled"
  >("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const roomsByBlock = useMemo(() => {
    const groups = new Map<string, AdminRoomRecord[]>();
    for (const room of rooms) {
      const list = groups.get(room.block) ?? [];
      list.push(room);
      groups.set(room.block, list);
    }
    return [...groups.entries()];
  }, [rooms]);

  const selectedBlockRoom = useMemo(
    () => rooms.find((room) => room.id === selectedBlockRoomId) ?? rooms[0] ?? null,
    [rooms, selectedBlockRoomId],
  );

  const blockedRooms = useMemo(
    () => rooms.filter((room) => room.is_blocked),
    [rooms],
  );

  const filteredBookings = useMemo(() => {
    const query = searchFilter.trim().toLowerCase();
    return bookings.filter((entry) => {
      if (statusFilter !== "all" && entry.status !== statusFilter) {
        return false;
      }
      if (dateFilter && entry.booking_date !== dateFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        entry.room?.code ?? "",
        entry.room?.name_ms ?? "",
        entry.room?.name ?? "",
        entry.profile?.full_name ?? "",
        entry.purpose ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [bookings, statusFilter, searchFilter, dateFilter]);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Time-slot blocking & atomic override */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
          <h2 className="text-xl font-semibold text-slate-950">
            Block a time slot (with optional override)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Reserve a maintenance or event block between 08:00 and 22:00. Enable
            force override to atomically cancel overlapping user bookings.
          </p>

          {timeBlockState.success ? (
            <p
              className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
              role="status"
            >
              {timeBlockState.success}
            </p>
          ) : null}

          {timeBlockState.error ? (
            <p
              className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
              role="alert"
            >
              {timeBlockState.error}
            </p>
          ) : null}

          <form action={timeBlockAction} className="mt-5 space-y-4">
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="time-block-room"
              >
                Room
              </label>
              <select
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                defaultValue={rooms[0]?.id ?? ""}
                id="time-block-room"
                name="roomId"
                required
              >
                {roomsByBlock.map(([block, blockRooms]) => (
                  <optgroup key={block} label={block}>
                    {blockRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.code} — {room.name_ms ?? room.name ?? room.code}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {timeBlockState.fieldErrors?.roomId?.[0] ? (
                <p className="mt-1 text-xs text-rose-700">
                  {timeBlockState.fieldErrors.roomId[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="time-block-date"
              >
                Date
              </label>
              <input
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                defaultValue={todayDate}
                id="time-block-date"
                name="bookingDate"
                required
                type="date"
              />
              {timeBlockState.fieldErrors?.bookingDate?.[0] ? (
                <p className="mt-1 text-xs text-rose-700">
                  {timeBlockState.fieldErrors.bookingDate[0]}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                  htmlFor="time-block-start"
                >
                  Start time
                </label>
                <input
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                  defaultValue="09:00"
                  id="time-block-start"
                  max="21:59"
                  min="08:00"
                  name="startTime"
                  required
                  type="time"
                />
                {timeBlockState.fieldErrors?.startTime?.[0] ? (
                  <p className="mt-1 text-xs text-rose-700">
                    {timeBlockState.fieldErrors.startTime[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                  htmlFor="time-block-end"
                >
                  End time
                </label>
                <input
                  className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                  defaultValue="12:00"
                  id="time-block-end"
                  max="22:00"
                  min="08:01"
                  name="endTime"
                  required
                  type="time"
                />
                {timeBlockState.fieldErrors?.endTime?.[0] ? (
                  <p className="mt-1 text-xs text-rose-700">
                    {timeBlockState.fieldErrors.endTime[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="time-block-reason"
              >
                Reason (optional)
              </label>
              <input
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                id="time-block-reason"
                maxLength={200}
                name="reason"
                placeholder="e.g. Faculty exam setup or projector servicing"
                type="text"
              />
            </div>

            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-sm text-amber-950">
              <input
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-700 focus:ring-amber-500"
                name="forceOverride"
                type="checkbox"
                value="true"
              />
              <span>
                <span className="font-semibold">
                  Force override overlapping confirmed bookings
                </span>
                <span className="block text-xs text-amber-900">
                  Atomically cancels any conflicting user bookings in this time
                  range before applying the admin block.
                </span>
              </span>
            </label>

            <button
              className="min-h-12 w-full rounded-lg bg-sky-700 px-4 text-base font-semibold text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={timeBlockPending}
              type="submit"
            >
              {timeBlockPending ? "Applying time block..." : "Apply time block"}
            </button>
          </form>
        </section>

        {/* Whole-room blocking */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-6">
          <h2 className="text-xl font-semibold text-slate-950">
            Block or unblock a whole room
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Temporarily prevent all new bookings for a room and show a status
            reason on its public page.
          </p>

          {roomBlockState.success ? (
            <p
              className="mt-4 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950"
              role="status"
            >
              {roomBlockState.success}
            </p>
          ) : null}

          {roomBlockState.error ? (
            <p
              className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-900"
              role="alert"
            >
              {roomBlockState.error}
            </p>
          ) : null}

          <form
            action={roomBlockAction}
            className="mt-5 space-y-4"
            key={selectedBlockRoom?.id ?? "room-block"}
          >
            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="whole-room-select"
              >
                Room
              </label>
              <select
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                id="whole-room-select"
                name="roomId"
                onChange={(event) => setSelectedBlockRoomId(event.target.value)}
                required
                value={selectedBlockRoom?.id ?? ""}
              >
                {roomsByBlock.map(([block, blockRooms]) => (
                  <optgroup key={block} label={block}>
                    {blockRooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.code} — {room.name_ms ?? room.name ?? room.code}
                        {room.is_blocked ? " [Blocked]" : ""}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {selectedBlockRoom ? (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
                Current status:{" "}
                <span
                  className={
                    selectedBlockRoom.is_blocked
                      ? "font-semibold text-rose-800"
                      : "font-semibold text-emerald-800"
                  }
                >
                  {selectedBlockRoom.is_blocked ? "Blocked" : "Open"}
                </span>
                {selectedBlockRoom.is_blocked && selectedBlockRoom.block_reason
                  ? ` — ${selectedBlockRoom.block_reason}`
                  : ""}
              </div>
            ) : null}

            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-slate-800"
                htmlFor="whole-room-reason"
              >
                Block reason (shown to users when blocked)
              </label>
              <input
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                defaultValue={selectedBlockRoom?.block_reason ?? ""}
                id="whole-room-reason"
                maxLength={240}
                name="blockReason"
                placeholder="e.g. Air-conditioning repair in progress"
                type="text"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                className="min-h-11 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
                disabled={roomBlockPending || !selectedBlockRoom}
                name="isBlocked"
                type="submit"
                value="true"
              >
                {roomBlockPending ? "Updating..." : "Block room"}
              </button>
              <button
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                disabled={roomBlockPending || !selectedBlockRoom}
                name="isBlocked"
                type="submit"
                value="false"
              >
                {roomBlockPending ? "Updating..." : "Unblock room"}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <h3 className="text-sm font-semibold text-slate-900">
              Currently blocked rooms ({blockedRooms.length})
            </h3>
            {blockedRooms.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">
                No rooms are currently blocked at the room level.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-200">
                {blockedRooms.map((room) => (
                  <li
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                    key={room.id}
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-950">
                        {room.code} · {room.block}
                      </p>
                      <p className="text-xs text-slate-600">
                        {room.block_reason ?? "No reason provided"}
                      </p>
                    </div>
                    <QuickUnblockButton room={room} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* All bookings & blocks list */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              All bookings &amp; admin blocks ({filteredBookings.length})
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Showing up to 300 most recent records across all rooms.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            aria-label="Filter bookings by room, user, or purpose"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            onChange={(event) => setSearchFilter(event.target.value)}
            placeholder="Filter room, requester, purpose..."
            type="search"
            value={searchFilter}
          />
          <select
            aria-label="Filter by booking status"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            onChange={(event) =>
              setStatusFilter(
                event.target.value as
                  | "all"
                  | "confirmed"
                  | "admin_blocked"
                  | "cancelled",
              )
            }
            value={statusFilter}
          >
            <option value="all">All statuses</option>
            <option value="confirmed">Confirmed</option>
            <option value="admin_blocked">Admin blocks</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            aria-label="Filter by date"
            className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
            onChange={(event) => setDateFilter(event.target.value)}
            type="date"
            value={dateFilter}
          />
        </div>

        {filteredBookings.length === 0 ? (
          <p className="mt-5 rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            No bookings or admin blocks match the current filter.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
            {filteredBookings.map((entry) => {
              const requesterLabel =
                entry.status === "admin_blocked"
                  ? "Admin block"
                  : entry.profile?.full_name
                    ? `${entry.profile.full_name} (${entry.profile.role})`
                    : entry.profile?.role
                      ? `Registered ${entry.profile.role}`
                      : "Unknown user";

              return (
                <li
                  className="flex flex-wrap items-start justify-between gap-4 py-4"
                  key={entry.id}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-slate-950">
                        {entry.room?.code ?? "Unknown room"}
                      </span>
                      {statusBadge(entry.status)}
                      <span className="text-xs text-slate-500">
                        {entry.room?.block ?? ""}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800">
                      {entry.booking_date} ·{" "}
                      {formatTimeDisplay(entry.start_time)} –{" "}
                      {formatTimeDisplay(entry.end_time)}
                    </p>
                    <p className="text-xs text-slate-600">
                      Requested by:{" "}
                      <span className="font-medium text-slate-800">
                        {requesterLabel}
                      </span>
                      {entry.purpose ? ` · ${entry.purpose}` : ""}
                    </p>
                  </div>

                  {entry.status !== "cancelled" ? (
                    <AdminCancelButton
                      bookingId={entry.id}
                      label={
                        entry.status === "admin_blocked"
                          ? "Remove block"
                          : "Cancel booking"
                      }
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
