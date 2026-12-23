"use client";

import { useState } from "react";

type CampusBackdropProps = {
  className?: string;
};

export function CampusBackdrop({ className = "" }: CampusBackdropProps) {
  const [imageMissing, setImageMissing] = useState(false);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Atmospheric dusk fallback */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 62% 18%, rgba(251, 182, 138, 0.42) 0%, rgba(167, 139, 250, 0.28) 38%, rgba(30, 21, 56, 0.92) 78%, #0c0a14 100%), linear-gradient(180deg, #4b3d68 0%, #2a2142 48%, #0c0a14 100%)",
        }}
      />

      {/* User-supplied 3D FCSIT campus render */}
      {!imageMissing ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
          onError={() => setImageMissing(true)}
          src="/images/campus-bg.jpg"
        />
      ) : null}

      {/* Dusk-violet scrim for glassmorphic contrast */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#17112b]/50 via-[#130e24]/30 to-[#0c0a14]" />
    </div>
  );
}
