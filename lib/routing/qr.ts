import { z } from "zod";

const checkpointCodeSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "Checkpoint code may only contain letters, numbers, hyphens, and underscores.",
  );

/**
 * Extracts a QR checkpoint code from a scanned QR payload.
 * Supports:
 * - Full URLs: https://example.com/navigate?start=QR_BLOK_A_L0
 * - Relative paths: /navigate?start=QR_BLOK_A_L0
 * - Raw checkpoint codes: QR_BLOK_A_L0
 */
export function parseQrStartCode(rawPayload: string): string | null {
  const trimmed = rawPayload.trim();
  if (!trimmed) {
    return null;
  }

  // Try URL or relative path with ?start=...
  if (trimmed.includes("://") || trimmed.startsWith("/")) {
    try {
      const url = trimmed.startsWith("/")
        ? new URL(trimmed, "https://indoornavi.local")
        : new URL(trimmed);

      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return null;
      }

      const startParam = url.searchParams.get("start");
      if (!startParam) {
        return null;
      }

      const parsed = checkpointCodeSchema.safeParse(startParam);
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  }

  const parsed = checkpointCodeSchema.safeParse(trimmed);
  return parsed.success ? parsed.data : null;
}

export function buildNavigateHref(params: {
  start?: string | null;
  dest?: string | null;
}): string {
  const search = new URLSearchParams();
  if (params.start?.trim()) {
    search.set("start", params.start.trim());
  }
  if (params.dest?.trim()) {
    search.set("dest", params.dest.trim());
  }
  const query = search.toString();
  return query ? `/navigate?${query}` : "/navigate";
}
