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

const inputClass =
  "min-h-11 w-full rounded-xl border border-white/15 bg-[#100d19] px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40";
const labelClass =
  "mb-1.5 block text-xs font-semibold tracking-wider text-slate-300 uppercase";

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
          className="min-h-10 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Updating..." : label}
        </button>
      </form>
      {state.error ? (
        <p className="text-xs text-rose-300" role="alert">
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
          className="min-h-10 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Unblocking..." : "Unblock"}
        </button>
      </form>
      {state.error ? (
        <p className="text-xs text-rose-300" role="alert">
          {state.error}
        </p>
      ) : null}
    </div>
  );
}

function statusBadge(status: AdminBookingRecord["status"]) {
  if (status === "confirmed") {
    return (
      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
        Confirmed
      </span>
    );
  }
  if (status === "admin_blocked") {
    return (
      <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-200">
        Admin block
      </span>
    );
  }
  return (
    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-slate-400">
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
    () =>
      rooms.find((room) => room.id === selectedBlockRoomId) ?? rooms[0] ?? null,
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
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Time-slot blocking & atomic override */}
        <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-xl lg:col-span-6">
          <h2 className="text-xl font-semibold text-white">
            Block a time slot (with optional override)
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Reserve a maintenance or event block between 08:00 and 22:00. Enable
            force override to atomically cancel overlapping user bookings.
          </p>

          {timeBlockState.success ? (
            <p
              className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-100"
              role="status"
            >
              {timeBlockState.success}
            </p>
          ) : null}

          {timeBlockState.error ? (
            <p
              className="mt-4 rounded-xl border border-rose-400/35 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
              role="alert"
            >
              {timeBlockState.error}
            </p>
          ) : null}

          <form action={timeBlockAction} className="mt-5 space-y-4">
            <div>
              <label className={labelClass} htmlFor="time-block-room">
                Room
              </label>
              <select
                className={inputClass}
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
                <p className="mt-1 text-xs text-rose-300">
                  {timeBlockState.fieldErrors.roomId[0]}
                </p>
              ) : null}
            </div>

            <div>
              <label className={labelClass} htmlFor="time-block-date">
                Date
              </label>
              <input
                className={inputClass}
                defaultValue={todayDate}
                id="time-block-date"
                name="bookingDate"
                required
                type="date"
              />
              {timeBlockState.fieldErrors?.bookingDate?.[0] ? (
                <p className="mt-1 text-xs text-rose-300">
                  {timeBlockState.fieldErrors.bookingDate[0]}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="time-block-start">
                  Start time
                </label>
                <input
                  className={inputClass}
                  defaultValue="09:00"
                  id="time-block-start"
                  max="21:59"
                  min="08:00"
                  name="startTime"
                  required
                  type="time"
                />
                {timeBlockState.fieldErrors?.startTime?.[0] ? (
                  <p className="mt-1 text-xs text-rose-300">
                    {timeBlockState.fieldErrors.startTime[0]}
                  </p>
                ) : null}
              </div>

              <div>
                <label className={labelClass} htmlFor="time-block-end">
                  End time
                </label>
                <input
                  className={inputClass}
                  defaultValue="12:00"
                  id="time-block-end"
                  max="22:00"
                  min="08:01"
                  name="endTime"
                  required
                  type="time"
                />
                {timeBlockState.fieldErrors?.endTime?.[0] ? (
                  <p className="mt-1 text-xs text-rose-300">
                    {timeBlockState.fieldErrors.endTime[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="time-block-reason">
                Reason (optional)
              </label>
              <input
                className={inputClass}
                id="time-block-reason"
                maxLength={200}
                name="reason"
                placeholder="e.g. Faculty exam setup or projector servicing"
                type="text"
              />
            </div>

            <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-950/40 px-3.5 py-2.5 text-sm text-amber-100">
              <input
                className="mt-0.5 h-4 w-4 rounded border-amber-400 bg-[#100d19] accent-amber-500"
                name="forceOverride"
                type="checkbox"
                value="true"
              />
              <span>
                <span className="font-semibold">
                  Force override overlapping confirmed bookings
                </span>
                <span className="block text-xs text-amber-200/80">
                  Atomically cancels any conflicting user bookings in this time
                  range before applying the admin block.
                </span>
              </span>
            </label>

            <button
              className="fin-btn-primary min-h-12 w-full rounded-xl px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              disabled={timeBlockPending}
              type="submit"
            >
              {timeBlockPending ? "Applying time block..." : "Apply time block"}
            </button>
          </form>
        </section>

        {/* Whole-room blocking */}
        <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-xl lg:col-span-6">
          <h2 className="text-xl font-semibold text-white">
            Block or unblock a whole room
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Temporarily prevent all new bookings for a room and show a status
            reason on its public page.
          </p>

          {roomBlockState.success ? (
            <p
              className="mt-4 rounded-xl border border-emerald-400/35 bg-emerald-950/60 px-4 py-3 text-sm text-emerald-100"
              role="status"
            >
              {roomBlockState.success}
            </p>
          ) : null}

          {roomBlockState.error ? (
            <p
              className="mt-4 rounded-xl border border-rose-400/35 bg-rose-950/60 px-4 py-3 text-sm text-rose-100"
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
              <label className={labelClass} htmlFor="whole-room-select">
                Room
              </label>
              <select
                className={inputClass}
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
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                Current status:{" "}
                <span
                  className={
                    selectedBlockRoom.is_blocked
                      ? "font-semibold text-rose-300"
                      : "font-semibold text-emerald-300"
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
              <label className={labelClass} htmlFor="whole-room-reason">
                Block reason (shown to users when blocked)
              </label>
              <input
                className={inputClass}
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
                className="min-h-11 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-60"
                disabled={roomBlockPending || !selectedBlockRoom}
                name="isBlocked"
                type="submit"
                value="true"
              >
                {roomBlockPending ? "Updating..." : "Block room"}
              </button>
              <button
                className="min-h-11 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-60"
                disabled={roomBlockPending || !selectedBlockRoom}
                name="isBlocked"
                type="submit"
                value="false"
              >
                {roomBlockPending ? "Updating..." : "Unblock room"}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-white/10 pt-5">
            <h3 className="text-sm font-semibold text-white">
              Currently blocked rooms ({blockedRooms.length})
            </h3>
            {blockedRooms.length === 0 ? (
              <p className="mt-2 text-sm text-slate-400">
                No rooms are currently blocked at the room level.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-white/10">
                {blockedRooms.map((room) => (
                  <li
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                    key={room.id}
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {room.code} · {room.block}
                      </p>
                      <p className="text-xs text-slate-400">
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
      <section className="rounded-3xl border border-white/10 bg-[#151221]/95 p-6 shadow-xl">
        <div>
          <h2 className="text-xl font-semibold text-white">
            All bookings &amp; admin blocks ({filteredBookings.length})
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Showing up to 300 most recent records across all rooms.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <input
            aria-label="Filter bookings by room, user, or purpose"
            className={inputClass}
            onChange={(event) => setSearchFilter(event.target.value)}
            placeholder="Filter room, requester, purpose..."
            type="search"
            value={searchFilter}
          />
          <select
            aria-label="Filter by booking status"
            className={inputClass}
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
            className={inputClass}
            onChange={(event) => setDateFilter(event.target.value)}
            type="date"
            value={dateFilter}
          />
        </div>

        {filteredBookings.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-6 text-center text-sm text-slate-300">
            No bookings or admin blocks match the current filter.
          </p>
        ) : (
          <ul className="mt-5 divide-y divide-white/10 border-t border-white/10">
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
                      <span className="text-base font-bold text-white">
                        {entry.room?.code ?? "Unknown room"}
                      </span>
                      {statusBadge(entry.status)}
                      <span className="text-xs text-slate-400">
                        {entry.room?.block ?? ""}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-200">
                      {entry.booking_date} ·{" "}
                      {formatTimeDisplay(entry.start_time)} –{" "}
                      {formatTimeDisplay(entry.end_time)}
                    </p>
                    <p className="text-xs text-slate-400">
                      Requested by:{" "}
                      <span className="font-medium text-slate-200">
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
