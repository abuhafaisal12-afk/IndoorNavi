type RoomTypeThumbnailProps = {
  code: string;
  roomType: string;
  block: string;
  size?: "sm" | "md";
};

function getVisualTheme(roomType: string) {
  const normalized = roomType.toLowerCase();
  if (normalized.includes("lab")) {
    return {
      gradient: "from-violet-600/85 via-indigo-800/90 to-slate-950",
      badge: "LAB",
      accent: "#c4b5fd",
    };
  }
  if (normalized.includes("lecture")) {
    return {
      gradient: "from-fuchsia-700/80 via-purple-900/90 to-slate-950",
      badge: "LECTURE",
      accent: "#f0abfc",
    };
  }
  if (normalized.includes("tutorial")) {
    return {
      gradient: "from-indigo-600/85 via-violet-900/90 to-slate-950",
      badge: "TUTORIAL",
      accent: "#a5b4fc",
    };
  }
  if (normalized.includes("seminar") || normalized.includes("meeting")) {
    return {
      gradient: "from-sky-700/80 via-indigo-900/90 to-slate-950",
      badge: "SEMINAR",
      accent: "#7dd3fc",
    };
  }
  if (normalized.includes("bridge")) {
    return {
      gradient: "from-purple-600/85 via-fuchsia-900/90 to-slate-950",
      badge: "BRIDGE",
      accent: "#e9d5ff",
    };
  }
  return {
    gradient: "from-slate-700/85 via-violet-950/90 to-slate-950",
    badge: "SPACE",
    accent: "#cbd5e1",
  };
}

export function RoomTypeThumbnail({
  code,
  roomType,
  block,
  size = "md",
}: RoomTypeThumbnailProps) {
  const theme = getVisualTheme(roomType);
  const sizeClass =
    size === "sm"
      ? "h-20 w-24 rounded-xl"
      : "h-24 w-32 sm:h-28 sm:w-36 rounded-xl";

  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 overflow-hidden border border-white/15 bg-gradient-to-br ${theme.gradient} ${sizeClass} shadow-inner`}
    >
      <svg
        className="absolute inset-0 h-full w-full opacity-30"
        preserveAspectRatio="none"
        viewBox="0 0 160 112"
      >
        <path
          d="M0 28 H160 M0 56 H160 M0 84 H160 M40 0 V112 M80 0 V112 M120 0 V112"
          stroke={theme.accent}
          strokeOpacity="0.4"
          strokeWidth="0.8"
        />
        <rect
          fill={theme.accent}
          fillOpacity="0.16"
          height="36"
          rx="6"
          width="68"
          x="16"
          y="22"
        />
        <rect
          fill={theme.accent}
          fillOpacity="0.24"
          height="16"
          rx="4"
          width="48"
          x="96"
          y="42"
        />
      </svg>

      <div className="relative flex h-full flex-col justify-between p-2.5">
        <span className="inline-flex w-fit rounded-md bg-black/35 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-white/90 uppercase backdrop-blur-sm">
          {theme.badge}
        </span>
        <div>
          <p className="truncate text-xs font-bold tracking-tight text-white">
            {code}
          </p>
          <p className="truncate text-[10px] text-white/75">{block}</p>
        </div>
      </div>
    </div>
  );
}
