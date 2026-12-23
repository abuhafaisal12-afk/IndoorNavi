export type RoomCategoryId = "all" | "tutorial" | "lab" | "lecture" | "other";

export type RoomCategoryOption = {
  id: RoomCategoryId;
  label: string;
};

export const ROOM_CATEGORIES: readonly RoomCategoryOption[] = [
  { id: "all", label: "All rooms" },
  { id: "tutorial", label: "Tutorial rooms" },
  { id: "lab", label: "Labs" },
  { id: "lecture", label: "Lecture Halls" },
  { id: "other", label: "Seminar & Other" },
] as const;

export function matchesRoomCategory(
  roomType: string,
  category: RoomCategoryId,
): boolean {
  if (category === "all") {
    return true;
  }

  const normalized = roomType.trim().toLowerCase();

  switch (category) {
    case "tutorial":
      return normalized.includes("tutorial");
    case "lab":
      return normalized.includes("lab");
    case "lecture":
      return normalized.includes("lecture");
    case "other":
      return (
        !normalized.includes("tutorial") &&
        !normalized.includes("lab") &&
        !normalized.includes("lecture")
      );
  }
}
