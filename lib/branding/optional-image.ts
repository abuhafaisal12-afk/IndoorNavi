export type ImageProbeTarget = {
  src: string;
  readonly naturalWidth: number;
  onload: (() => void) | HTMLImageElement["onload"];
  onerror: (() => void) | HTMLImageElement["onerror"];
};

export type ImageProbeFactory = () => ImageProbeTarget;

type ProbeStatus = "probing" | "available" | "missing";

export function createOptionalImageStore(createProbe?: ImageProbeFactory) {
  const statusBySrc = new Map<string, ProbeStatus>();
  const listenersBySrc = new Map<string, Set<() => void>>();

  const defaultFactory: ImageProbeFactory | undefined =
    createProbe ??
    (typeof window !== "undefined" && typeof window.Image === "function"
      ? () => new window.Image()
      : undefined);

  function notify(src: string) {
    const listeners = listenersBySrc.get(src);
    if (!listeners) return;
    for (const listener of listeners) {
      listener();
    }
  }

  function ensureProbed(src: string) {
    if (statusBySrc.has(src) || !defaultFactory) {
      return;
    }

    statusBySrc.set(src, "probing");
    const probe = defaultFactory();
    probe.onload = () => {
      statusBySrc.set(src, probe.naturalWidth > 0 ? "available" : "missing");
      notify(src);
    };
    probe.onerror = () => {
      statusBySrc.set(src, "missing");
      notify(src);
    };
    probe.src = src;
  }

  return {
    subscribe(src: string, listener: () => void): () => void {
      let listeners = listenersBySrc.get(src);
      if (!listeners) {
        listeners = new Set();
        listenersBySrc.set(src, listeners);
      }
      listeners.add(listener);

      ensureProbed(src);

      return () => {
        const current = listenersBySrc.get(src);
        if (!current) return;
        current.delete(listener);
        if (current.size === 0) {
          listenersBySrc.delete(src);
        }
      };
    },

    getSnapshot(src: string): boolean {
      return statusBySrc.get(src) === "available";
    },

    getServerSnapshot(): boolean {
      return false;
    },

    markMissing(src: string): void {
      if (statusBySrc.get(src) === "missing") return;
      statusBySrc.set(src, "missing");
      notify(src);
    },
  };
}

export const optionalPublicImageStore = createOptionalImageStore();
