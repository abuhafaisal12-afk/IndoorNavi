"use client";

import { useLinkStatus } from "next/link";

export function LinkPendingIndicator({
  className = "ml-auto",
}: {
  className?: string;
}) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden="true"
      className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full border-2 border-current border-t-transparent transition-opacity duration-150 ${
        pending ? "animate-spin opacity-90" : "opacity-0"
      } ${className}`}
    />
  );
}
