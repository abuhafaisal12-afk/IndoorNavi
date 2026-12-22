import createGraph, { type Graph, type Link, type Node } from "ngraph.graph";
import ngraphPath from "ngraph.path";

export const WALKING_SPEED_MPS = 1.2;
export const STAIRS_PENALTY_SECONDS = 25;
export const LIFT_PENALTY_SECONDS = 35;
export const BRIDGE_PENALTY_SECONDS = 10;

export type NodeType =
  | "room_door"
  | "corridor"
  | "junction"
  | "stairs"
  | "lift"
  | "entrance"
  | "block_connector"
  | "qr_checkpoint";

export type NavigationFloor = {
  id: string;
  block: string;
  level: number;
  name: string | null;
  svg_path: string;
  svg_width: number | null;
  svg_height: number | null;
};

export type NavigationNode = {
  id: string;
  floor_id: string;
  x: number;
  y: number;
  node_type: NodeType;
  landmark_label: string | null;
};

export type NavigationEdge = {
  id: string;
  from_node_id: string;
  to_node_id: string;
  distance: number;
  is_bidirectional: boolean;
};

export type QrCheckpointRecord = {
  id: string;
  code: string;
  node_id: string;
  label: string | null;
};

export type NavigationRoom = {
  id: string;
  code: string;
  name: string | null;
  name_ms: string | null;
  name_en: string | null;
  block: string;
  floor_id: string;
  room_type: string;
  graph_node_id: string | null;
  svg_element_id: string | null;
  floor: {
    id: string;
    block: string;
    level: number;
    name: string | null;
  } | null;
};

export type NavigationGraphData = {
  floors: NavigationFloor[];
  nodes: NavigationNode[];
  edges: NavigationEdge[];
  rooms?: Pick<NavigationRoom, "code" | "name_ms" | "name" | "graph_node_id">[];
};

export type RoutingOptions = {
  accessibleOnly?: boolean;
};

export type RouteFloorSegment = {
  floorId: string;
  block: string;
  level: number;
  floorName: string;
  nodeIds: string[];
  points: Array<{ x: number; y: number }>;
};

export type DirectionStepKind =
  | "start"
  | "walk"
  | "stairs"
  | "lift"
  | "bridge"
  | "arrive";

export type DirectionStep = {
  id: string;
  kind: DirectionStepKind;
  instruction: string;
  block: string;
  floorName: string;
  distanceMeters: number;
  landmark?: string;
};

export type ComputedRoute = {
  nodeIds: string[];
  segments: RouteFloorSegment[];
  steps: DirectionStep[];
  totalDistanceMeters: number;
  estimatedSeconds: number;
  estimatedLabel: string;
  floorsTraversed: Array<{
    floorId: string;
    block: string;
    level: number;
    name: string;
  }>;
  usesStairs: boolean;
  usesLift: boolean;
  crossesBridge: boolean;
};

export type RouteComputationResult =
  | {
      ok: true;
      route: ComputedRoute;
    }
  | {
      ok: false;
      reason: "missing_start" | "missing_destination" | "no_path";
      message: string;
    };

type EdgeLinkData = {
  id: string;
  distance: number;
};

function formatFloorLabel(floor: NavigationFloor | undefined): string {
  if (!floor) {
    return "Unknown floor";
  }
  return floor.name?.trim() || `Level ${floor.level}`;
}

export function formatWalkingTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.round(totalSeconds));
  if (clamped === 0) {
    return "0 min";
  }
  if (clamped < 60) {
    return "< 1 min";
  }
  const minutes = Math.ceil(clamped / 60);
  return `${minutes} min`;
}

export function buildNavigationGraph(
  nodes: NavigationNode[],
  edges: NavigationEdge[],
): Graph<NavigationNode, EdgeLinkData> {
  const graph = createGraph<NavigationNode, EdgeLinkData>();
  const nodeIds = new Set<string>();

  for (const node of nodes) {
    graph.addNode(node.id, node);
    nodeIds.add(node.id);
  }

  for (const edge of edges) {
    if (!nodeIds.has(edge.from_node_id) || !nodeIds.has(edge.to_node_id)) {
      continue;
    }

    const distance = Math.max(0, Number(edge.distance) || 0);
    graph.addLink(edge.from_node_id, edge.to_node_id, {
      id: edge.id,
      distance,
    });

    if (edge.is_bidirectional) {
      graph.addLink(edge.to_node_id, edge.from_node_id, {
        id: edge.id,
        distance,
      });
    }
  }

  return graph;
}

function getTransitionPenaltySeconds(
  fromNode: NavigationNode,
  toNode: NavigationNode,
  floorsById: Map<string, NavigationFloor>,
): { kind: "stairs" | "lift" | "bridge" | null; seconds: number } {
  const fromFloor = floorsById.get(fromNode.floor_id);
  const toFloor = floorsById.get(toNode.floor_id);

  if (
    fromFloor &&
    toFloor &&
    fromFloor.block !== toFloor.block &&
    (fromNode.node_type === "block_connector" ||
      toNode.node_type === "block_connector")
  ) {
    return { kind: "bridge", seconds: BRIDGE_PENALTY_SECONDS };
  }

  if (fromNode.floor_id !== toNode.floor_id) {
    if (fromNode.node_type === "lift" || toNode.node_type === "lift") {
      return { kind: "lift", seconds: LIFT_PENALTY_SECONDS };
    }
    if (fromNode.node_type === "stairs" || toNode.node_type === "stairs") {
      return { kind: "stairs", seconds: STAIRS_PENALTY_SECONDS };
    }
    if (
      fromFloor &&
      toFloor &&
      fromFloor.block !== toFloor.block
    ) {
      return { kind: "bridge", seconds: BRIDGE_PENALTY_SECONDS };
    }
  }

  return { kind: null, seconds: 0 };
}

function describeNode(
  node: NavigationNode,
  roomLabelByNodeId: Map<string, string>,
): string {
  const roomLabel = roomLabelByNodeId.get(node.id);
  if (roomLabel) {
    return roomLabel;
  }
  if (node.landmark_label?.trim()) {
    return node.landmark_label.trim();
  }
  switch (node.node_type) {
    case "entrance":
      return "Entrance";
    case "stairs":
      return "Stairs";
    case "lift":
      return "Lift";
    case "block_connector":
      return "Inter-block bridge";
    case "qr_checkpoint":
      return "QR checkpoint";
    case "room_door":
      return "Room";
    default:
      return "Corridor";
  }
}

export function computeRoute(
  data: NavigationGraphData,
  startNodeId: string,
  destinationNodeId: string,
  options: RoutingOptions = {},
): RouteComputationResult {
  const floorsById = new Map<string, NavigationFloor>();
  for (const floor of data.floors) {
    floorsById.set(floor.id, floor);
  }

  const nodesById = new Map<string, NavigationNode>();
  for (const node of data.nodes) {
    nodesById.set(node.id, node);
  }

  const startNode = nodesById.get(startNodeId);
  if (!startNode) {
    return {
      ok: false,
      reason: "missing_start",
      message: "The selected starting point is not linked to the navigation graph.",
    };
  }

  const destinationNode = nodesById.get(destinationNodeId);
  if (!destinationNode) {
    return {
      ok: false,
      reason: "missing_destination",
      message: "The selected destination room is not linked to the navigation graph yet.",
    };
  }

  const roomLabelByNodeId = new Map<string, string>();
  for (const room of data.rooms ?? []) {
    if (room.graph_node_id) {
      const displayName = room.name_ms ?? room.name;
      roomLabelByNodeId.set(
        room.graph_node_id,
        displayName ? `${room.code} (${displayName})` : room.code,
      );
    }
  }

  if (startNodeId === destinationNodeId) {
    const floor = floorsById.get(startNode.floor_id);
    const block = floor?.block ?? "Unknown block";
    const floorName = formatFloorLabel(floor);
    const label = describeNode(startNode, roomLabelByNodeId);

    return {
      ok: true,
      route: {
        nodeIds: [startNode.id],
        segments: [
          {
            floorId: startNode.floor_id,
            block,
            level: floor?.level ?? 0,
            floorName,
            nodeIds: [startNode.id],
            points: [{ x: Number(startNode.x), y: Number(startNode.y) }],
          },
        ],
        steps: [
          {
            id: "step-0",
            kind: "arrive",
            instruction: `You are already at ${label}.`,
            block,
            floorName,
            distanceMeters: 0,
            landmark: label,
          },
        ],
        totalDistanceMeters: 0,
        estimatedSeconds: 0,
        estimatedLabel: "0 min",
        floorsTraversed: [
          {
            floorId: startNode.floor_id,
            block,
            level: floor?.level ?? 0,
            name: floorName,
          },
        ],
        usesStairs: false,
        usesLift: false,
        crossesBridge: false,
      },
    };
  }

  const graph = buildNavigationGraph(data.nodes, data.edges);
  const { aStar } = ngraphPath;

  const pathFinder = aStar<NavigationNode, EdgeLinkData>(graph, {
    oriented: true,
    blocked(
      fromNode: Node<NavigationNode>,
      toNode: Node<NavigationNode>,
    ): boolean {
      if (!options.accessibleOnly) {
        return false;
      }
      const fromData = fromNode.data;
      const toData = toNode.data;
      if (
        (fromData.node_type === "stairs" && fromData.id !== startNodeId) ||
        (toData.node_type === "stairs" && toData.id !== destinationNodeId)
      ) {
        return true;
      }
      return false;
    },
    distance(
      fromNode: Node<NavigationNode>,
      toNode: Node<NavigationNode>,
      link: Link<EdgeLinkData>,
    ): number {
      const baseDistance = link.data?.distance ?? 0;
      const penalty = getTransitionPenaltySeconds(
        fromNode.data,
        toNode.data,
        floorsById,
      );
      return baseDistance + penalty.seconds * WALKING_SPEED_MPS;
    },
    heuristic(
      fromNode: Node<NavigationNode>,
      toNode: Node<NavigationNode>,
    ): number {
      if (fromNode.data.floor_id !== toNode.data.floor_id) {
        return 0;
      }
      const dx = Number(fromNode.data.x) - Number(toNode.data.x);
      const dy = Number(fromNode.data.y) - Number(toNode.data.y);
      return Math.hypot(dx, dy) * 0.1;
    },
  });

  // ngraph.path returns nodes from destination back to start
  const rawPath = pathFinder.find(startNodeId, destinationNodeId);
  if (rawPath.length === 0) {
    return {
      ok: false,
      reason: "no_path",
      message: options.accessibleOnly
        ? "No step-free route was found between these points. Try disabling the accessible-only filter."
        : "No walkable route was found between the selected points.",
    };
  }

  const orderedNodes = rawPath.map((item) => item.data).reverse();
  const nodeIds = orderedNodes.map((node) => node.id);

  // Lookup edge distances along the chosen path
  const edgeDistanceLookup = new Map<string, number>();
  for (const edge of data.edges) {
    const distance = Math.max(0, Number(edge.distance) || 0);
    edgeDistanceLookup.set(`${edge.from_node_id}->${edge.to_node_id}`, distance);
    if (edge.is_bidirectional) {
      edgeDistanceLookup.set(`${edge.to_node_id}->${edge.from_node_id}`, distance);
    }
  }

  // Group into per-floor polyline segments
  const segments: RouteFloorSegment[] = [];
  const floorsTraversed: ComputedRoute["floorsTraversed"] = [];
  const seenFloors = new Set<string>();

  for (const node of orderedNodes) {
    const floor = floorsById.get(node.floor_id);
    const block = floor?.block ?? "Unknown block";
    const level = floor?.level ?? 0;
    const floorName = formatFloorLabel(floor);

    if (!seenFloors.has(node.floor_id)) {
      seenFloors.add(node.floor_id);
      floorsTraversed.push({
        floorId: node.floor_id,
        block,
        level,
        name: floorName,
      });
    }

    const lastSegment = segments[segments.length - 1];
    if (lastSegment && lastSegment.floorId === node.floor_id) {
      lastSegment.nodeIds.push(node.id);
      lastSegment.points.push({ x: Number(node.x), y: Number(node.y) });
    } else {
      segments.push({
        floorId: node.floor_id,
        block,
        level,
        floorName,
        nodeIds: [node.id],
        points: [{ x: Number(node.x), y: Number(node.y) }],
      });
    }
  }

  // Generate human-readable steps & calculate distance/time
  const steps: DirectionStep[] = [];
  let totalDistanceMeters = 0;
  let totalPenaltySeconds = 0;
  let usesStairs = false;
  let usesLift = false;
  let crossesBridge = false;

  const startFloor = floorsById.get(startNode.floor_id);
  const startLabel = describeNode(startNode, roomLabelByNodeId);
  steps.push({
    id: "step-start",
    kind: "start",
    instruction: `Start at ${startLabel} (${startFloor?.block ?? "FCSIT"}, ${formatFloorLabel(startFloor)}).`,
    block: startFloor?.block ?? "FCSIT",
    floorName: formatFloorLabel(startFloor),
    distanceMeters: 0,
    landmark: startLabel,
  });

  let pendingWalkDistance = 0;
  let pendingLandmarks: string[] = [];

  const flushWalkStep = (
    targetNode: NavigationNode,
    stepIndex: number,
  ) => {
    if (pendingWalkDistance <= 0 && pendingLandmarks.length === 0) {
      return;
    }
    const floor = floorsById.get(targetNode.floor_id);
    const roundedDist = Math.round(pendingWalkDistance);
    const targetLabel = describeNode(targetNode, roomLabelByNodeId);
    const landmarkClause =
      pendingLandmarks.length > 0
        ? ` passing ${pendingLandmarks.join(", ")}`
        : "";
    const distanceClause = roundedDist > 0 ? ` (~${roundedDist} m)` : "";

    steps.push({
      id: `step-walk-${stepIndex}`,
      kind: "walk",
      instruction: `Walk toward ${targetLabel}${landmarkClause}${distanceClause}.`,
      block: floor?.block ?? "FCSIT",
      floorName: formatFloorLabel(floor),
      distanceMeters: roundedDist,
      landmark: targetLabel,
    });

    pendingWalkDistance = 0;
    pendingLandmarks = [];
  };

  for (let i = 0; i < orderedNodes.length - 1; i += 1) {
    const current = orderedNodes[i]!;
    const next = orderedNodes[i + 1]!;
    const edgeDistance =
      edgeDistanceLookup.get(`${current.id}->${next.id}`) ?? 0;
    totalDistanceMeters += edgeDistance;

    const transition = getTransitionPenaltySeconds(current, next, floorsById);
    if (transition.kind) {
      flushWalkStep(current, i);
      totalPenaltySeconds += transition.seconds;

      const fromFloor = floorsById.get(current.floor_id);
      const toFloor = floorsById.get(next.floor_id);
      const toBlock = toFloor?.block ?? "FCSIT";
      const toFloorName = formatFloorLabel(toFloor);
      const transitionLandmark =
        current.landmark_label?.trim() || next.landmark_label?.trim();

      if (transition.kind === "bridge") {
        crossesBridge = true;
        const bridgeLabel = transitionLandmark || "inter-block bridge";
        steps.push({
          id: `step-bridge-${i}`,
          kind: "bridge",
          instruction: `Cross ${bridgeLabel} from ${fromFloor?.block ?? "current block"} (${formatFloorLabel(fromFloor)}) to ${toBlock} (${toFloorName}).`,
          block: toBlock,
          floorName: toFloorName,
          distanceMeters: Math.round(edgeDistance),
          landmark: bridgeLabel,
        });
      } else if (transition.kind === "lift") {
        usesLift = true;
        const liftLabel = transitionLandmark || "the lift";
        const directionWord =
          (toFloor?.level ?? 0) > (fromFloor?.level ?? 0) ? "up" : "down";
        steps.push({
          id: `step-lift-${i}`,
          kind: "lift",
          instruction: `Take ${liftLabel} ${directionWord} to ${toFloorName} (${toBlock}).`,
          block: toBlock,
          floorName: toFloorName,
          distanceMeters: Math.round(edgeDistance),
          landmark: liftLabel,
        });
      } else if (transition.kind === "stairs") {
        usesStairs = true;
        const stairsLabel = transitionLandmark || "the stairs";
        const directionWord =
          (toFloor?.level ?? 0) > (fromFloor?.level ?? 0) ? "up" : "down";
        steps.push({
          id: `step-stairs-${i}`,
          kind: "stairs",
          instruction: `Take ${stairsLabel} ${directionWord} to ${toFloorName} (${toBlock}).`,
          block: toBlock,
          floorName: toFloorName,
          distanceMeters: Math.round(edgeDistance),
          landmark: stairsLabel,
        });
      }
    } else {
      pendingWalkDistance += edgeDistance;
      if (
        i + 1 < orderedNodes.length - 1 &&
        next.landmark_label?.trim() &&
        !pendingLandmarks.includes(next.landmark_label.trim())
      ) {
        pendingLandmarks.push(next.landmark_label.trim());
      }
    }
  }

  flushWalkStep(destinationNode, orderedNodes.length);

  const destFloor = floorsById.get(destinationNode.floor_id);
  const destLabel = describeNode(destinationNode, roomLabelByNodeId);
  steps.push({
    id: "step-arrive",
    kind: "arrive",
    instruction: `Arrive at ${destLabel} (${destFloor?.block ?? "FCSIT"}, ${formatFloorLabel(destFloor)}).`,
    block: destFloor?.block ?? "FCSIT",
    floorName: formatFloorLabel(destFloor),
    distanceMeters: 0,
    landmark: destLabel,
  });

  const roundedTotalDistance = Math.round(totalDistanceMeters);
  const estimatedSeconds = Math.round(
    totalDistanceMeters / WALKING_SPEED_MPS + totalPenaltySeconds,
  );

  return {
    ok: true,
    route: {
      nodeIds,
      segments,
      steps,
      totalDistanceMeters: roundedTotalDistance,
      estimatedSeconds,
      estimatedLabel: formatWalkingTime(estimatedSeconds),
      floorsTraversed,
      usesStairs,
      usesLift,
      crossesBridge,
    },
  };
}
