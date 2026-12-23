"use client";

import { useState } from "react";
import Link from "next/link";

type FinLogoProps = {
  compact?: boolean;
  href?: string;
};

export function FinLogo({ compact = false, href = "/" }: FinLogoProps) {
  const [crestMissing, setCrestMissing] = useState(false);
  const [wordmarkMissing, setWordmarkMissing] = useState(false);

  return (
    <Link
      className="group inline-flex flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
      href={href}
    >
      <span className="inline-flex items-center gap-2">
        {!crestMissing ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt="Universiti Malaya FSKTM"
            className={
              compact
                ? "h-6 w-auto object-contain opacity-95"
                : "h-7 w-auto object-contain opacity-95"
            }
            onError={() => setCrestMissing(true)}
            src="/images/um-fsktm-logo.png"
          />
        ) : null}

        {!wordmarkMissing ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt="FIN"
            className={
              compact
                ? "h-4 w-auto object-contain mix-blend-screen"
                : "h-5 w-auto object-contain mix-blend-screen"
            }
            onError={() => setWordmarkMissing(true)}
            src="/images/fin-wordmark.webp"
          />
        ) : (
          <span className="text-base font-bold tracking-[0.18em] text-white">
            FIN
          </span>
        )}
      </span>

      <span
        className={
          compact
            ? "mt-1 text-[9px] font-medium tracking-[0.14em] text-slate-300 uppercase"
            : "mt-0.5 text-[9px] font-semibold tracking-[0.14em] text-white/90 uppercase"
        }
      >
        {compact ? "FCSIT Navigator" : "FCSIT Indoor Navigator"}
      </span>
    </Link>
  );
}
