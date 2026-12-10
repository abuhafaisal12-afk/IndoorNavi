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
  variant?: "light" | "dark";
  initialQuery?: string;
  buttonLabel?: string;
  placeholder?: string;
};

export function RoomSearchBox({
  variant = "light",
  initialQuery = "",
  buttonLabel = "Search",
  placeholder = "Room code or name",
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

  const inputClassName =
    variant === "dark"
      ? "min-h-12 flex-1 rounded-lg border border-slate-600 bg-white px-4 text-base text-slate-950 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-300"
      : "min-h-12 flex-1 rounded-lg border border-slate-300 px-4 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";
  const buttonClassName =
    variant === "dark"
      ? "min-h-12 rounded-lg bg-sky-600 px-6 font-semibold text-white hover:bg-sky-500"
      : "min-h-12 rounded-lg bg-sky-700 px-6 font-semibold text-white hover:bg-sky-800";

  return (
    <div className="relative">
      <Form action="/search" className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor={listboxId}>
          Search FCSIT rooms by code or name
        </label>
        <input
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          aria-autocomplete="list"
          aria-controls={rooms.length > 0 ? listboxId : undefined}
          aria-expanded={isOpen && rooms.length > 0}
          autoComplete="off"
          className={inputClassName}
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
        <button className={buttonClassName} type="submit">
          {buttonLabel}
        </button>
      </Form>

      {isOpen && query.trim().length >= 2 ? (
        <div
          className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-lg sm:right-28 sm:left-0"
        >
          {isLoading ? (
            <p className="px-4 py-3 text-sm text-slate-600" role="status">
              Finding matching rooms…
            </p>
          ) : null}
          {error ? (
            <p className="px-4 py-3 text-sm text-rose-800" role="alert">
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
                    className={`block min-h-14 w-full px-4 py-2 text-left hover:bg-slate-100 focus:bg-slate-100 focus:outline-none ${
                      activeIndex === index ? "bg-slate-100" : ""
                    }`}
                    id={`${listboxId}-option-${index}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectRoom(room)}
                    role="option"
                    type="button"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-semibold text-slate-950">
                        {room.code}
                      </span>
                      <span className="text-xs text-slate-500">
                        {room.room_type}
                      </span>
                    </span>
                    <span className="block text-sm text-slate-800">
                      {room.name_ms ?? room.name ?? "Name unavailable"}
                      {room.name_en ? ` · ${room.name_en}` : ""}
                    </span>
                    <span className="block text-xs text-slate-600">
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
