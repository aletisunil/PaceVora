"use client";

import { useCallback, useRef } from "react";
import { useReaderStore } from "@/store/readerStore";

interface ProgressScrubberProps {
  onSeek: (i: number) => void;
}

export function ProgressScrubber({ onSeek }: ProgressScrubberProps) {
  const tokens = useReaderStore((s) => s.tokens);
  const index = useReaderStore((s) => s.index);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const handleFromClientX = useCallback(
    (clientX: number) => {
      if (!trackRef.current || tokens.length === 0) return;
      const rect = trackRef.current.getBoundingClientRect();
      const ratio = Math.max(
        0,
        Math.min(1, (clientX - rect.left) / rect.width),
      );
      onSeek(Math.floor(ratio * (tokens.length - 1)));
    },
    [tokens.length, onSeek],
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    handleFromClientX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 0) return;
    handleFromClientX(e.clientX);
  };

  const pct =
    tokens.length > 1 ? (index / (tokens.length - 1)) * 100 : 0;

  return (
    <div
      ref={trackRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      role="slider"
      aria-valuemin={0}
      aria-valuemax={Math.max(0, tokens.length - 1)}
      aria-valuenow={index}
      tabIndex={tokens.length > 0 ? 0 : -1}
      className="relative w-full h-2 rounded-full bg-surface-2 cursor-pointer touch-none"
    >
      <div
        className="absolute inset-y-0 left-0 rounded-full bg-accent"
        style={{ width: `${pct}%`, boxShadow: "0 0 12px var(--accent-glow)" }}
      />
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-accent border-2 border-bg"
        style={{ left: `${pct}%`, boxShadow: "0 0 12px var(--accent-glow)" }}
      />
    </div>
  );
}
