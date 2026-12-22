"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DirectionsList } from "@/components/navigation/DirectionsList";
import { QrScannerModal } from "@/components/navigation/QrScannerModal";
import { computeRoute, type NavigationRoom } from "@/lib/routing/engine";
import { buildNavigateHref } from "@/lib/routing/qr";
import type { NavigationPageData } from "@/lib/routing/queries";

type NavigationWorkbenchProps = {
  data: NavigationPageData;
  initialStart: string;
  initialDest: string;
};

type StartSelectionOption = {
  value: string;
  nodeId: string | null;
  label: string;
  group: string;
};

function formatRoomOptionLabel(room: NavigationRoom): string {
  const displayName = room.name_ms ?? room.name ?? room.name_en ?? room.code;
  const floorLabel = room.floor?.name ? ` (${room.floor.name})` : "";
  return `${room.code} — ${displayName}${floorLabel}`;
}

export function NavigationWorkbench({
  data,
  initialStart,
  initialDest,
}: NavigationWorkbenchProps) {
  const [startValue, setStartValue] = useState(initialStart);
  const [destCode, setDestCode] = useState(initialDest);
  const [accessibleOnly, setAccessibleOnly] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [qrNotice, setQrNotice] = useState<string | null>(null);

  const hasGraphData = data.nodes.length > 0 && data.edges.length > 0;

  const floorsById = useMemo(() => {
    const map = new Map(data.floors.map((floor) => [floor.id, floor]));
    return map;
  }, [data.floors]);

  const roomsByBlock = useMemo(() => {
    const groups = new Map<string, NavigationRoom[]>();
    for (const room of data.rooms) {
      const list = groups.get(room.block) ?? [];
      list.push(room);
      groups.set(room.block, list);
    }
    return [...groups.entries()];
  }, [data.rooms]);

  const startOptions = useMemo<StartSelectionOption[]>(() => {
    const options: StartSelectionOption[] = [];

    for (const checkpoint of data.checkpoints) {
      options.push({
        value: checkpoint.code,
        nodeId: checkpoint.node_id,
        label: checkpoint.label
          ? `${checkpoint.label} (${checkpoint.code})`
          : checkpoint.code,
        group: "QR checkpoints",
      });
    }

    for (const node of data.nodes) {
      if (node.node_type === "entrance" || node.node_type === "block_connector") {
        const floor = floorsById.get(node.floor_id);
        const locationLabel = floor
          ? `${floor.block}${floor.name ? ` · ${floor.name}` : ""}`
          : "FCSIT";
        options.push({
          value: node.id,
          nodeId: node.id,
          label: `${node.landmark_label ?? "Entrance"} (${locationLabel})`,
          group: "Entrances & landmarks",
        });
      }
    }

    for (const room of data.rooms) {
      options.push({
        value: room.code,
        nodeId: room.graph_node_id,
        label: formatRoomOptionLabel(room),
        group: `${room.block} rooms`,
      });
    }

    return options;
  }, [data.checkpoints, data.nodes, data.rooms, floorsById]);

  const groupedStartOptions = useMemo(() => {
    const groups = new Map<string, StartSelectionOption[]>();
    for (const option of startOptions) {
      const list = groups.get(option.group) ?? [];
      list.push(option);
      groups.set(option.group, list);
    }
    return [...groups.entries()];
  }, [startOptions]);

  const matchedStart = useMemo(() => {
    if (!startValue.trim()) {
      return null;
    }
    const normalized = startValue.trim().toLowerCase();
    return (
      startOptions.find(
        (option) => option.value.toLowerCase() === normalized,
      ) ?? null
    );
  }, [startOptions, startValue]);

  const selectedDestRoom = useMemo(() => {
    if (!destCode.trim()) {
      return null;
    }
    const normalized = destCode.trim().toLowerCase();
    return (
      data.rooms.find((room) => room.code.toLowerCase() === normalized) ?? null
    );
  }, [data.rooms, destCode]);

  // Keep URL query parameters in sync for shareable links without full navigation
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const nextHref = buildNavigateHref({
      start: matchedStart?.value ?? (startValue.trim() || null),
      dest: selectedDestRoom?.code ?? (destCode.trim() || null),
    });
    const currentHref = `${window.location.pathname}${window.location.search}`;
    if (nextHref !== currentHref) {
      window.history.replaceState(null, "", nextHref);
    }
  }, [destCode, matchedStart, selectedDestRoom, startValue]);

  const routeResult = useMemo(() => {
    if (!hasGraphData || !matchedStart?.nodeId || !selectedDestRoom?.graph_node_id) {
      return null;
    }

    return computeRoute(
      {
        floors: data.floors,
        nodes: data.nodes,
        edges: data.edges,
        rooms: data.rooms,
      },
      matchedStart.nodeId,
      selectedDestRoom.graph_node_id,
      { accessibleOnly },
    );
  }, [
    accessibleOnly,
    data.edges,
    data.floors,
    data.nodes,
    data.rooms,
    hasGraphData,
    matchedStart,
    selectedDestRoom,
  ]);

  const canSwap =
    Boolean(selectedDestRoom) &&
    Boolean(
      data.rooms.some(
        (room) => room.code.toLowerCase() === startValue.trim().toLowerCase(),
      ),
    );

  const handleSwap = () => {
    if (!canSwap || !selectedDestRoom) {
      return;
    }
    const previousStart = startValue;
    setStartValue(selectedDestRoom.code);
    setDestCode(previousStart);
    setQrNotice(null);
  };

  const handleQrDetected = (checkpointCode: string) => {
    setStartValue(checkpointCode);
    const knownCheckpoint = data.checkpoints.find(
      (cp) => cp.code.toLowerCase() === checkpointCode.toLowerCase(),
    );
    if (knownCheckpoint) {
      setQrNotice(
        `Starting point set from QR checkpoint: ${knownCheckpoint.label ?? knownCheckpoint.code}.`,
      );
    } else {
      setQrNotice(
        `Scanned QR checkpoint "${checkpointCode}". This checkpoint is not linked to a floor-plan node yet.`,
      );
    }
  };

  const unmatchedStartCode =
    startValue.trim() && !matchedStart ? startValue.trim() : null;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">
              Plan your indoor route
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Choose your starting point or scan a nearby QR checkpoint, then
              select your destination room.
            </p>
          </div>
          <button
            className="min-h-11 rounded-lg border border-sky-200 bg-sky-50 px-4 text-sm font-semibold text-sky-900 hover:bg-sky-100"
            onClick={() => setScannerOpen(true)}
            type="button"
          >
            Scan QR checkpoint
          </button>
        </div>

        {qrNotice ? (
          <p
            className="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm text-sky-950"
            role="status"
          >
            {qrNotice}
          </p>
        ) : null}

        {unmatchedStartCode ? (
          <p
            className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-950"
            role="status"
          >
            Start checkpoint <span className="font-mono font-semibold">{unmatchedStartCode}</span>{" "}
            was received from the link/QR code, but it is not registered in the
            navigation graph yet.
          </p>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="nav-start"
            >
              Starting point
            </label>
            <select
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              id="nav-start"
              onChange={(event) => {
                setStartValue(event.target.value);
                setQrNotice(null);
              }}
              value={matchedStart?.value ?? ""}
            >
              <option value="">Select starting location...</option>
              {groupedStartOptions.map(([group, options]) => (
                <optgroup key={group} label={group}>
                  {options.map((option) => (
                    <option key={`${group}-${option.value}`} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label
              className="mb-1.5 block text-sm font-medium text-slate-800"
              htmlFor="nav-dest"
            >
              Destination room
            </label>
            <select
              className="min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
              id="nav-dest"
              onChange={(event) => setDestCode(event.target.value)}
              value={selectedDestRoom?.code ?? ""}
            >
              <option value="">Select destination room...</option>
              {roomsByBlock.map(([block, blockRooms]) => (
                <optgroup key={block} label={block}>
                  {blockRooms.map((room) => (
                    <option key={room.id} value={room.code}>
                      {formatRoomOptionLabel(room)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
            <input
              checked={accessibleOnly}
              className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
              onChange={(event) => setAccessibleOnly(event.target.checked)}
              type="checkbox"
            />
            Prefer step-free route (avoid stairs)
          </label>

          {canSwap ? (
            <button
              className="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              onClick={handleSwap}
              type="button"
            >
              Swap start &amp; destination
            </button>
          ) : null}
        </div>
      </section>

      {selectedDestRoom ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">
                Destination · {selectedDestRoom.block}
                {selectedDestRoom.floor?.name
                  ? ` · ${selectedDestRoom.floor.name}`
                  : ""}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-950">
                {selectedDestRoom.code}
              </h2>
              <p className="mt-1 text-sm text-slate-700">
                {selectedDestRoom.name_ms ?? selectedDestRoom.name ?? ""}
                {selectedDestRoom.name_en
                  ? ` · ${selectedDestRoom.name_en}`
                  : ""}
              </p>
            </div>
            <Link
              className="min-h-11 inline-flex items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              href={`/rooms/${encodeURIComponent(selectedDestRoom.code)}`}
            >
              View room details
            </Link>
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-semibold text-slate-950">
            Step-by-step directions
          </h2>

          {!hasGraphData ? (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-700">
              <p className="font-semibold text-slate-900">
                Floor-plan navigation graph is pending
              </p>
              <p className="mt-1.5">
                The routing engine, QR checkpoint scanner, and deep links are
                ready. Step-by-step indoor directions and walking times will
                activate automatically as soon as FCSIT floor-plan SVGs and
                walkable graph nodes (including the{" "}
                <span className="font-mono">LINK-A-TO-B</span> ↔{" "}
                <span className="font-mono">LINK-B-TO-A</span> bridge) are
                seeded.
              </p>
            </div>
          ) : !matchedStart || !selectedDestRoom ? (
            <p className="mt-4 rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-600">
              Select both a starting point and a destination room above to
              generate walking directions.
            </p>
          ) : routeResult && routeResult.ok ? (
            <div className="mt-4">
              <DirectionsList route={routeResult.route} />
            </div>
          ) : (
            <p
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              role="alert"
            >
              {routeResult?.message ??
                "One of the selected locations is not yet linked to a navigation graph node."}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-lg font-semibold text-slate-950">
            2D Floor Map
          </h2>
          <div className="mt-4 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <p className="text-sm font-semibold text-slate-800">
              Interactive SVG floor plan coming soon
            </p>
            <p className="mt-2 max-w-xs text-xs leading-5 text-slate-600">
              Once per-floor SVGs for Blok A and Blok B (Aras Bawah, Aras Dua,
              Aras Tiga) are supplied, the zoomable floor map and highlighted
              route overlay will render here.
            </p>
            {routeResult && routeResult.ok ? (
              <div className="mt-4 w-full rounded-lg border border-slate-200 bg-white p-3 text-left text-xs text-slate-700">
                <p className="font-semibold text-slate-900">
                  Route segments ready ({routeResult.route.segments.length})
                </p>
                <ul className="mt-1.5 space-y-1">
                  {routeResult.route.segments.map((segment, index) => (
                    <li key={`${segment.floorId}-${index}`}>
                      {segment.block} · {segment.floorName} (
                      {segment.nodeIds.length} nodes)
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleQrDetected}
      />
    </div>
  );
}
