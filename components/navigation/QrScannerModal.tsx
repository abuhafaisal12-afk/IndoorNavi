"use client";

import { useEffect, useId, useRef, useState } from "react";
import { parseQrStartCode } from "@/lib/routing/qr";

type QrScannerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onDetected: (checkpointCode: string) => void;
};

export function QrScannerModal({
  isOpen,
  onClose,
  onDetected,
}: QrScannerModalProps) {
  const rawId = useId();
  const readerElementId = `fin-qr-reader-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraStatus, setCameraStatus] = useState<
    "starting" | "scanning" | "error"
  >("starting");
  const [manualInput, setManualInput] = useState("");
  const [manualError, setManualError] = useState<string | null>(null);
  const handledRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    handledRef.current = false;
    let cancelled = false;
    let scannerInstance: {
      stop: () => Promise<void>;
      clear: () => void;
    } | null = null;

    async function startScanner() {
      setCameraStatus("starting");
      setCameraError(null);

      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        if (cancelled) {
          return;
        }

        const scanner = new Html5Qrcode(readerElementId);
        scannerInstance = scanner;

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
          },
          (decodedText) => {
            if (handledRef.current) {
              return;
            }
            const parsed = parseQrStartCode(decodedText);
            if (!parsed) {
              setCameraError(
                "Scanned QR code is not a valid FCSIT navigation checkpoint.",
              );
              return;
            }
            handledRef.current = true;
            void scanner
              .stop()
              .catch(() => {})
              .finally(() => {
                onDetected(parsed);
                onClose();
              });
          },
          () => {
            // Ignore per-frame decode misses while scanning.
          },
        );

        if (!cancelled) {
          setCameraStatus("scanning");
        }
      } catch {
        if (!cancelled) {
          setCameraStatus("error");
          setCameraError(
            "Unable to access camera. Check browser camera permissions or enter the checkpoint code below.",
          );
        }
      }
    }

    void startScanner();

    return () => {
      cancelled = true;
      if (scannerInstance) {
        const activeScanner = scannerInstance;
        scannerInstance = null;
        void activeScanner
          .stop()
          .catch(() => {})
          .finally(() => {
            try {
              activeScanner.clear();
            } catch {
              // Ignore cleanup errors if element already unmounted.
            }
          });
      }
    };
  }, [isOpen, onClose, onDetected, readerElementId]);

  if (!isOpen) {
    return null;
  }

  const handleManualSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseQrStartCode(manualInput);
    if (!parsed) {
      setManualError(
        "Enter a valid checkpoint code (e.g. QR_BLOK_A_L0) or navigation link.",
      );
      return;
    }
    setManualError(null);
    setManualInput("");
    onDetected(parsed);
    onClose();
  };

  return (
    <div
      aria-labelledby="qr-scanner-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#191529] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              className="text-lg font-semibold text-white"
              id="qr-scanner-title"
            >
              Scan QR checkpoint
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Point your camera at a faculty QR sticker to set your starting
              location.
            </p>
          </div>
          <button
            className="min-h-10 rounded-xl border border-white/15 bg-white/5 px-3 text-sm font-medium text-slate-200 hover:bg-white/10"
            onClick={onClose}
            type="button"
          >
            Close
          </button>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-black">
          <div className="min-h-56 w-full" id={readerElementId} />
        </div>

        {cameraStatus === "starting" ? (
          <p className="mt-3 text-xs text-slate-300">Starting camera...</p>
        ) : null}

        {cameraError ? (
          <p
            className="mt-3 rounded-xl border border-amber-400/35 bg-amber-950/50 px-3 py-2 text-xs text-amber-100"
            role="alert"
          >
            {cameraError}
          </p>
        ) : null}

        <form
          className="mt-5 border-t border-white/10 pt-4"
          onSubmit={handleManualSubmit}
        >
          <label
            className="block text-xs font-semibold tracking-wider text-slate-300 uppercase"
            htmlFor="manual-qr-code"
          >
            Or enter checkpoint code manually
          </label>
          <div className="mt-2 flex gap-2">
            <input
              className="min-h-11 flex-1 rounded-xl border border-white/15 bg-[#100d19] px-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
              id="manual-qr-code"
              onChange={(event) => {
                setManualInput(event.target.value);
                setManualError(null);
              }}
              placeholder="e.g. QR_BLOK_A_L0"
              type="text"
              value={manualInput}
            />
            <button
              className="fin-btn-primary min-h-11 rounded-xl px-4 text-sm font-semibold text-white"
              type="submit"
            >
              Apply
            </button>
          </div>
          {manualError ? (
            <p className="mt-1.5 text-xs text-rose-300" role="alert">
              {manualError}
            </p>
          ) : null}
        </form>
      </div>
    </div>
  );
}
