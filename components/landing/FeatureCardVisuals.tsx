"use client";

import { useState } from "react";

export function InteractiveMapPreview() {
  const [mode, setMode] = useState<"2d" | "3d">("2d");

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">
          2D &amp; 3D Interactive Maps
        </h3>
        <div
          aria-label="Map preview mode"
          className="inline-flex rounded-lg border border-white/15 bg-white/10 p-0.5 text-xs font-semibold"
          role="group"
        >
          <button
            aria-pressed={mode === "2d"}
            className={`rounded-md px-3 py-1 transition ${
              mode === "2d"
                ? "bg-violet-600 text-white shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
            onClick={() => setMode("2d")}
            type="button"
          >
            2D
          </button>
          <button
            aria-pressed={mode === "3d"}
            className={`rounded-md px-3 py-1 transition ${
              mode === "3d"
                ? "bg-violet-600 text-white shadow-sm"
                : "text-slate-300 hover:text-white"
            }`}
            onClick={() => setMode("3d")}
            type="button"
          >
            3D
          </button>
        </div>
      </div>

      <div className="relative flex min-h-48 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#141122]/90 p-4">
        <div
          className="w-full max-w-md transition-transform duration-500 ease-out"
          style={
            mode === "3d"
              ? {
                  transform:
                    "perspective(720px) rotateX(38deg) rotateZ(-14deg) scale(0.92)",
                  filter: "drop-shadow(0 18px 14px rgba(0, 0, 0, 0.55))",
                }
              : undefined
          }
        >
          <svg
            aria-label="Schematic preview of FCSIT Blok A and Blok B connecting bridge"
            className="h-auto w-full"
            viewBox="0 0 420 185"
          >
            {/* Blok A wings */}
            <rect
              fill="#e2e8f0"
              height="118"
              rx="6"
              width="175"
              x="16"
              y="26"
            />
            <rect
              fill="#38bdf8"
              fillOpacity="0.82"
              height="44"
              rx="4"
              width="42"
              x="24"
              y="34"
            />
            <text
              fill="#0f172a"
              fontSize="6.5"
              fontWeight="700"
              textAnchor="middle"
              x="45"
              y="58"
            >
              CCNA LAB
            </text>

            <rect
              fill="#60a5fa"
              fillOpacity="0.82"
              height="44"
              rx="4"
              width="44"
              x="72"
              y="34"
            />
            <text
              fill="#0f172a"
              fontSize="6.5"
              fontWeight="700"
              textAnchor="middle"
              x="94"
              y="58"
            >
              MM1 / MM2
            </text>

            <rect
              fill="#818cf8"
              fillOpacity="0.82"
              height="44"
              rx="4"
              width="62"
              x="122"
              y="34"
            />
            <text
              fill="#0f172a"
              fontSize="6.5"
              fontWeight="700"
              textAnchor="middle"
              x="153"
              y="58"
            >
              MICRO LABS
            </text>

            <rect
              fill="#a78bfa"
              fillOpacity="0.72"
              height="42"
              rx="4"
              width="58"
              x="24"
              y="94"
            />
            <text
              fill="#1e1b4b"
              fontSize="6"
              fontWeight="700"
              textAnchor="middle"
              x="53"
              y="117"
            >
              PG LOUNGE
            </text>

            <rect
              fill="#38bdf8"
              fillOpacity="0.75"
              height="36"
              rx="4"
              width="52"
              x="132"
              y="100"
            />
            <text
              fill="#0f172a"
              fontSize="5.8"
              fontWeight="700"
              textAnchor="middle"
              x="158"
              y="120"
            >
              COMP TECH
            </text>

            {/* Connecting Bridge */}
            <rect
              fill="#cbd5e1"
              height="20"
              rx="3"
              width="60"
              x="191"
              y="76"
            />
            <text
              fill="#94a3b8"
              fontSize="6"
              fontWeight="600"
              textAnchor="middle"
              x="221"
              y="109"
            >
              CONNECTING BRIDGE
            </text>

            {/* Blok B rotunda */}
            <circle cx="310" cy="86" fill="#e2e8f0" r="62" />
            <path
              d="M310 32 A54 54 0 0 1 362 86 L310 86 Z"
              fill="#7c3aed"
              fillOpacity="0.88"
            />
            <path
              d="M310 86 L362 86 A54 54 0 0 1 310 140 Z"
              fill="#38bdf8"
              fillOpacity="0.8"
            />
            <text
              fill="#ffffff"
              fontSize="6.5"
              fontWeight="700"
              textAnchor="middle"
              x="332"
              y="72"
            >
              BLOK B
            </text>

            {/* Highlighted indoor route */}
            <path
              d="M100 142 L100 86 L295 86 L325 70"
              fill="none"
              stroke="#7c3aed"
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeWidth="3.2"
            />
            <circle cx="100" cy="142" fill="#22c55e" r="4.5" />
            <circle cx="325" cy="70" fill="#a855f7" r="5" stroke="#fff" strokeWidth="1.5" />

            {/* Destination callout */}
            <rect
              fill="#1e1b2e"
              height="28"
              rx="6"
              stroke="#8b5cf6"
              strokeWidth="1"
              width="98"
              x="306"
              y="18"
            />
            <text fill="#c4b5fd" fontSize="5.8" fontWeight="600" x="314" y="29">
              Destination
            </text>
            <text fill="#ffffff" fontSize="6.8" fontWeight="700" x="314" y="39">
              Blok B · Aras Tiga
            </text>
          </svg>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        {mode === "2d"
          ? "Schematic preview — interactive 2D SVG floor maps plug into /navigate once FCSIT floor plans are seeded."
          : "Conceptual 3D perspective preview — live campus routing uses the 2D floor-plan graph."}
      </p>
    </div>
  );
}

export function QrCheckpointPreview() {
  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold leading-snug text-white">
          QR Navigation
          <br />
          Checkpoint
        </h3>
        <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 text-[11px] font-medium text-violet-200">
          Deep link ready
        </span>
      </div>

      <div className="relative flex min-h-48 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#231d38] to-[#13101e] p-4">
        {/* Wall QR Sign */}
        <div className="relative ml-10 w-36 rounded-xl border border-slate-200/80 bg-[#f7f4ec] p-3 text-center text-slate-900 shadow-lg">
          <p className="text-[9px] font-bold tracking-wider text-indigo-900">
            UM | FCSIT
          </p>
          <p className="mt-1 text-[8px] font-semibold text-slate-700">
            QR CHECKPOINT · 01
          </p>
          <p className="text-[7px] text-slate-500">MAIN ENTRANCE (BLOK A)</p>
          <div className="mx-auto mt-2 grid h-16 w-16 grid-cols-5 gap-0.5 rounded bg-white p-1.5 shadow-inner">
            {[
              1, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0,
              1, 1, 1,
            ].map((cell, idx) => (
              <span
                className={cell ? "rounded-[1px] bg-slate-950" : "bg-transparent"}
                key={idx}
              />
            ))}
          </div>
          <p className="mt-1.5 text-[7px] text-slate-500">
            Scan to set starting point
          </p>
        </div>

        {/* Tilted Phone Scanning */}
        <div className="absolute bottom-3 left-6 w-28 -rotate-6 rounded-2xl border-2 border-slate-700 bg-slate-950 p-2 shadow-2xl">
          <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-slate-700" />
          <div className="relative flex h-20 items-center justify-center rounded-lg bg-slate-800/90">
            <span className="h-12 w-12 rounded border-2 border-violet-400/90" />
            <span className="absolute inset-x-2 top-1/2 h-0.5 bg-violet-400 shadow-[0_0_8px_#a78bfa]" />
          </div>
          <div className="mt-1.5 rounded-md bg-violet-600/90 px-1.5 py-1 text-center text-[7px] font-semibold text-white">
            Checkpoint Found
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-400">
        Scan any faculty QR sticker with your phone camera or in-app scanner to
        auto-fill your starting location.
      </p>
    </div>
  );
}

export function GuidancePreview() {
  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div>
        <h3 className="text-lg font-semibold text-white">
          Live Step by Step Guidance
        </h3>
        <p className="mt-2 text-sm font-medium text-slate-200">
          Main entrance <span className="text-violet-400">→</span> Courtyard{" "}
          <span className="text-violet-400">→</span> DK2
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
        <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold">
          3 min · 300 m
        </span>
        <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-violet-200">
          Step-free option supported
        </span>
      </div>
    </div>
  );
}

export function RealtimeBookingPreview() {
  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div>
        <h3 className="text-lg font-semibold text-white">Real Time Bookings</h3>
        <p className="mt-1.5 text-sm text-slate-300">
          Reserve rooms 08:00 – 22:00 with instant conflict protection and live
          slot updates.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full border border-amber-400/30 bg-amber-500/15 px-2.5 py-1 font-medium text-amber-200">
          09:00 Booked
        </span>
        <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-medium text-emerald-200">
          10:00 Open
        </span>
        <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-2.5 py-1 font-medium text-violet-200">
          Realtime sync
        </span>
      </div>
    </div>
  );
}
