"use client";

import { useOptionalPublicImage } from "@/components/branding/useOptionalPublicImage";

const CAMPUS_BG_SRC = "/images/campus-bg.png";

type CampusBackdropProps = {
  className?: string;
};

export function CampusBackdrop({ className = "" }: CampusBackdropProps) {
  const { imageAvailable, markImageMissing } =
    useOptionalPublicImage(CAMPUS_BG_SRC);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Atmospheric dusk fallback matching the 3D campus twilight palette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 62% 18%, rgba(251, 182, 138, 0.42) 0%, rgba(167, 139, 250, 0.28) 38%, rgba(30, 21, 56, 0.92) 78%, #0c0a14 100%), linear-gradient(180deg, #4b3d68 0%, #2a2142 48%, #0c0a14 100%)",
        }}
      />

      {/* Subtle architectural perspective grid on fallback */}
      <svg
        className="absolute inset-0 h-full w-full opacity-20"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1200 720"
      >
        <defs>
          <linearGradient id="finBuildingGrad" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#4c1d95" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M0 540 L480 420 L920 470 L1200 390 L1200 720 L0 720 Z"
          fill="url(#finBuildingGrad)"
        />
        <path
          d="M120 510 L120 350 L360 300 L360 450 Z"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(255,255,255,0.16)"
        />
        <path
          d="M660 460 L660 280 L1080 230 L1080 420 Z"
          fill="rgba(139,92,246,0.12)"
          stroke="rgba(255,255,255,0.18)"
        />
        <path
          d="M360 365 L660 345 L660 385 L360 405 Z"
          fill="rgba(167,139,250,0.22)"
          stroke="rgba(255,255,255,0.28)"
        />
      </svg>

      {/* User-exported 3D campus render drop-in slot */}
      {imageAvailable ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center"
          onError={markImageMissing}
          src={CAMPUS_BG_SRC}
        />
      ) : null}

      {/* Scrim for guaranteed legibility over any exported image */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#140f26]/45 via-[#120d22]/25 to-[#0c0a14]" />
    </div>
  );
}
