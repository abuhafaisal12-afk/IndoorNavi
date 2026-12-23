"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useState,
  type KeyboardEvent,
} from "react";
import {
  roomSearchErrorSchema,
  roomSearchResponseSchema,
  type RoomSearchRoom,
} from "@/lib/rooms/search-terms";

type RoomSearchBoxProps = {
  variant?: "light" | "dark" | "hero" | "dashboard";
  initialQuery?: string;
  buttonLabel?: string;
  placeholder?: string;
};

export function RoomSearchBox({
  variant = "hero",
  initialQuery = "",
  buttonLabel = "Search",
  placeholder = "Search room code, room name or facility",
}: RoomSearchBoxProps) {
  const router = useRouter();
  const listboxId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [rooms, setRooms] = useState<RoomSearchRoom[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (trimmedQuery.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `/api/rooms/search?q=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );
        const responseBody: unknown = await response.json();

        if (!response.ok) {
          setRooms([]);
          const parsedError = roomSearchErrorSchema.safeParse(responseBody);
          setError(
            parsedError.success
              ? parsedError.data.error
              : "Room suggestions are unavailable.",
          );
        } else {
          const parsedResponse =
            roomSearchResponseSchema.safeParse(responseBody);
          if (!parsedResponse.success) {
            throw new Error("Invalid room suggestions response.");
          }
          setRooms(parsedResponse.data.rooms);
          setIsOpen(true);
        }
        setActiveIndex(-1);
      } catch (caughtError) {
        if (caughtError instanceof Error && caughtError.name === "AbortError") {
          return;
        }
        setRooms([]);
        setError("Room suggestions are unavailable. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  function selectRoom(room: RoomSearchRoom) {
    setIsOpen(false);
    router.push(`/rooms/${encodeURIComponent(room.code)}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" && rooms.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) => (current + 1) % rooms.length);
    } else if (event.key === "ArrowUp" && rooms.length > 0) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((current) =>
        current <= 0 ? rooms.length - 1 : current - 1,
      );
    } else if (
      event.key === "Enter" &&
      isOpen &&
      activeIndex >= 0 &&
      rooms[activeIndex]
    ) {
      event.preventDefault();
      selectRoom(rooms[activeIndex]);
    }
  }

  const isPillVariant = variant === "hero" || variant === "dashboard";

  return (
    <div className="relative">
      {isPillVariant ? (
        <Form
          action="/search"
          className={
            variant === "hero"
              ? "flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:items-center"
              : "flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/95 p-2 shadow-lg sm:flex-row sm:items-center"
          }
        >
          <label className="sr-only" htmlFor={listboxId}>
            Search FCSIT rooms by code or name
          </label>
          <div className="flex flex-1 items-center gap-2.5 pl-1.5">
            <span
              aria-hidden="true"
              className={
                variant === "hero"
                  ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#181326] text-white"
                  : "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-violet-600"
              }
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
              </svg>
            </span>
            <input
              aria-activedescendant={
                activeIndex >= 0
                  ? `${listboxId}-option-${activeIndex}`
                  : undefined
              }
              aria-autocomplete="list"
              aria-controls={rooms.length > 0 ? listboxId : undefined}
              aria-expanded={isOpen && rooms.length > 0}
              autoComplete="off"
              className="min-h-11 w-full bg-transparent pr-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none sm:text-base"
              defaultValue={initialQuery}
              id={listboxId}
              maxLength={100}
              name="q"
              onBlur={() => {
                window.setTimeout(() => setIsOpen(false), 120);
              }}
              onChange={(event) => {
                const value = event.target.value;
                setQuery(value);
                setRooms([]);
                setError("");
                setActiveIndex(-1);
                setIsLoading(value.trim().length >= 2);
                setIsOpen(true);
              }}
              onFocus={() => {
                if (rooms.length > 0) setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              role="combobox"
              type="search"
            />
          </div>
          <button
            className="fin-btn-primary inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold text-white transition"
            type="submit"
          >
            <span>{buttonLabel}</span>
            {variant === "hero" ? <span aria-hidden="true">→</span> : null}
          </button>
        </Form>
      ) : (
        <Form action="/search" className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor={listboxId}>
            Search FCSIT rooms by code or name
          </label>
          <input
            aria-activedescendant={
              activeIndex >= 0
                ? `${listboxId}-option-${activeIndex}`
                : undefined
            }
            aria-autocomplete="list"
            aria-controls={rooms.length > 0 ? listboxId : undefined}
            aria-expanded={isOpen && rooms.length > 0}
            autoComplete="off"
            className="min-h-12 flex-1 rounded-xl border border-white/20 bg-white px-4 text-base text-slate-950 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-300"
            defaultValue={initialQuery}
            id={listboxId}
            maxLength={100}
            name="q"
            onBlur={() => {
              window.setTimeout(() => setIsOpen(false), 120);
            }}
            onChange={(event) => {
              const value = event.target.value;
              setQuery(value);
              setRooms([]);
              setError("");
              setActiveIndex(-1);
              setIsLoading(value.trim().length >= 2);
              setIsOpen(true);
            }}
            onFocus={() => {
              if (rooms.length > 0) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            role="combobox"
            type="search"
          />
          <button
            className="fin-btn-primary min-h-12 rounded-xl px-6 font-semibold text-white"
            type="submit"
          >
            {buttonLabel}
          </button>
        </Form>
      )}

      {isOpen && query.trim().length >= 2 ? (
        <div className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-2xl">
          {isLoading ? (
            <p className="px-4 py-3 text-sm text-slate-600" role="status">
              Finding matching rooms…
            </p>
          ) : null}
          {error ? (
            <p className="px-4 py-3 text-sm text-rose-700" role="alert">
              {error}
            </p>
          ) : null}
          {!isLoading && !error && rooms.length === 0 ? (
            <p className="px-4 py-3 text-sm text-slate-600">
              No matching room suggestions.
            </p>
          ) : null}
          {rooms.length > 0 ? (
            <ul
              aria-label="Room suggestions"
              className="max-h-80 overflow-y-auto py-1"
              id={listboxId}
              role="listbox"
            >
              {rooms.map((room, index) => (
                <li key={room.code} role="presentation">
                  <button
                    aria-selected={activeIndex === index}
                    className={`block min-h-14 w-full px-4 py-2.5 text-left transition hover:bg-violet-50 focus:bg-violet-50 focus:outline-none ${
                      activeIndex === index ? "bg-violet-50" : ""
                    }`}
                    id={`${listboxId}-option-${index}`}
                    onClick={() => selectRoom(room)}
                    onMouseDown={(event) => event.preventDefault()}
                    role="option"
                    type="button"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-violet-950">
                        {room.code}
                      </span>
                      <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-medium text-violet-800">
                        {room.room_type}
                      </span>
                    </span>
                    <span className="block text-sm text-slate-800">
                      {room.name_ms ?? room.name ?? "Name unavailable"}
                      {room.name_en ? ` · ${room.name_en}` : ""}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {room.block} · {room.floor?.name ?? "Floor unavailable"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
