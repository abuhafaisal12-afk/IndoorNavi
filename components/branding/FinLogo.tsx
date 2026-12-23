"use client";

import Link from "next/link";
import { useOptionalPublicImage } from "@/components/branding/useOptionalPublicImage";

const FIN_LOGO_SRC = "/images/fin-logo.png";

type FinLogoProps = {
  compact?: boolean;
  href?: string;
};

export function FinLogo({ compact = false, href = "/" }: FinLogoProps) {
  const { imageAvailable, markImageMissing } =
    useOptionalPublicImage(FIN_LOGO_SRC);

  return (
    <Link
      className="group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
      href={href}
    >
      {imageAvailable ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt="FIN — FCSIT Indoor Navigator"
          className={compact ? "h-8 w-auto object-contain" : "h-9 w-auto object-contain"}
          onError={markImageMissing}
          src={FIN_LOGO_SRC}
        />
      ) : (
        <span className="inline-flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/25 bg-gradient-to-br from-violet-500/80 to-indigo-700/80 shadow-sm">
            <svg
              aria-hidden="true"
              className="h-4 w-4 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path
                d="M12 3L4 7v5c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V7l-8-4z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 12l2 2 4-4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-[0.18em] text-white">
              FIN
            </span>
            {!compact ? (
              <span className="mt-0.5 text-[9px] font-medium tracking-[0.14em] text-slate-300 uppercase">
                FCSIT Indoor Navigator
              </span>
            ) : (
              <span className="mt-0.5 text-[9px] font-medium tracking-[0.14em] text-slate-400 uppercase">
                FCSIT Navigator
              </span>
            )}
          </span>
        </span>
      )}
    </Link>
  );
}
