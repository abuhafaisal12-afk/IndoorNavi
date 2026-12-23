"use client";

import { useCallback, useSyncExternalStore } from "react";
import { optionalPublicImageStore } from "@/lib/branding/optional-image";

export function useOptionalPublicImage(src: string): {
  imageAvailable: boolean;
  markImageMissing: () => void;
} {
  const subscribe = useCallback(
    (onStoreChange: () => void) =>
      optionalPublicImageStore.subscribe(src, onStoreChange),
    [src],
  );

  const getSnapshot = useCallback(
    () => optionalPublicImageStore.getSnapshot(src),
    [src],
  );

  const imageAvailable = useSyncExternalStore(
    subscribe,
    getSnapshot,
    optionalPublicImageStore.getServerSnapshot,
  );

  const markImageMissing = useCallback(() => {
    optionalPublicImageStore.markMissing(src);
  }, [src]);

  return { imageAvailable, markImageMissing };
}
