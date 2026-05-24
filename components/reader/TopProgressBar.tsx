"use client";

import { useReaderStore } from "@/store/readerStore";

export function TopProgressBar() {
  const tokens = useReaderStore((s) => s.tokens);
  const index = useReaderStore((s) => s.index);
  const total = tokens.length;
  const pct = total > 1 ? (index / (total - 1)) * 100 : 0;

  return (
    <div
      className="fixed top-0 left-0 right-0 h-1 bg-surface-2 z-50"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
    >
      <div
        className="h-full bg-accent transition-[width] duration-150 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
