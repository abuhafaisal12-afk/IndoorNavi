import { createClient } from "@/lib/supabase/server";
import type {
  NavigationEdge,
  NavigationFloor,
  NavigationNode,
  NavigationRoom,
  QrCheckpointRecord,
} from "@/lib/routing/engine";

export type NavigationPageData = {
  floors: NavigationFloor[];
  nodes: NavigationNode[];
  edges: NavigationEdge[];
  checkpoints: QrCheckpointRecord[];
  rooms: NavigationRoom[];
};

export async function getNavigationData(): Promise<{
  data: NavigationPageData | null;
  error: string | null;
}> {
  const supabase = await createClient();

  const [floorsRes, nodesRes, edgesRes, checkpointsRes, roomsRes] =
    await Promise.all([
      supabase
        .from("floors")
        .select("id,block,level,name,svg_path,svg_width,svg_height")
        .order("block")
        .order("level"),
      supabase
        .from("map_nodes")
        .select("id,floor_id,x,y,node_type,landmark_label"),
      supabase
        .from("map_edges")
        .select("id,from_node_id,to_node_id,distance,is_bidirectional"),
      supabase
        .from("qr_checkpoints")
        .select("id,code,node_id,label")
        .order("code"),
      supabase
        .from("rooms")
        .select(
          "id,code,name,name_ms,name_en,block,floor_id,room_type,graph_node_id,svg_element_id,floor:floors(id,block,level,name)",
        )
        .order("block")
        .order("code"),
    ]);

  const firstError =
    floorsRes.error ??
    nodesRes.error ??
    edgesRes.error ??
    checkpointsRes.error ??
    roomsRes.error;

  if (firstError) {
    return {
      data: null,
      error: "Unable to load navigation data right now. Please try again later.",
    };
  }

  const floors: NavigationFloor[] = (floorsRes.data ?? []).map((row) => ({
    id: row.id,
    block: row.block,
    level: row.level,
    name: row.name,
    svg_path: row.svg_path,
    svg_width: row.svg_width === null ? null : Number(row.svg_width),
    svg_height: row.svg_height === null ? null : Number(row.svg_height),
  }));

  const nodes: NavigationNode[] = (nodesRes.data ?? []).map((row) => ({
    id: row.id,
    floor_id: row.floor_id,
    x: Number(row.x),
    y: Number(row.y),
    node_type: row.node_type,
    landmark_label: row.landmark_label,
  }));

  const edges: NavigationEdge[] = (edgesRes.data ?? []).map((row) => ({
    id: row.id,
    from_node_id: row.from_node_id,
    to_node_id: row.to_node_id,
    distance: Number(row.distance),
    is_bidirectional: Boolean(row.is_bidirectional),
  }));

  const checkpoints: QrCheckpointRecord[] = (checkpointsRes.data ?? []).map(
    (row) => ({
      id: row.id,
      code: row.code,
      node_id: row.node_id,
      label: row.label,
    }),
  );

  const rooms: NavigationRoom[] = (roomsRes.data ?? []).map((row) => {
    const joinedFloor = Array.isArray(row.floor) ? row.floor[0] : row.floor;
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      name_ms: row.name_ms,
      name_en: row.name_en,
      block: row.block,
      floor_id: row.floor_id,
      room_type: row.room_type,
      graph_node_id: row.graph_node_id,
      svg_element_id: row.svg_element_id,
      floor: joinedFloor ?? null,
    };
  });

  return {
    data: {
      floors,
      nodes,
      edges,
      checkpoints,
      rooms,
    },
    error: null,
  };
}
