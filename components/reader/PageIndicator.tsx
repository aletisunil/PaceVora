"use client";

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReaderStore } from "@/store/readerStore";
import { cn } from "@/lib/utils";

interface PageIndicatorProps {
  onJump: (i: number) => void;
}

export function PageIndicator({ onJump }: PageIndicatorProps) {
  const pages = useReaderStore((s) => s.pages);
  const totalPages = useReaderStore((s) => s.totalPages);
  const index = useReaderStore((s) => s.index);

  const currentPage = useMemo(() => {
    if (pages.length === 0) return 0;
    for (let i = pages.length - 1; i >= 0; i--) {
      const p = pages[i];
      if (index >= p.startIndex && p.endIndex > p.startIndex) return i;
      if (index >= p.startIndex) return i;
    }
    return 0;
  }, [pages, index]);

  if (pages.length === 0) return null;
  if (totalPages < 2) return null;

  const total = Math.max(totalPages, pages.length);
  const atFirst = currentPage <= 0;
  const atLast = currentPage >= pages.length - 1;

  const goPrev = () => {
    if (atFirst) return;
    const p = pages[currentPage - 1];
    onJump(p.startIndex);
  };
  const goNext = () => {
    if (atLast) return;
    const p = pages[currentPage + 1];
    onJump(p.startIndex);
  };

  const btn = cn(
    "w-7 h-7 rounded-full border border-border bg-surface-2 text-text-dim",
    "hover:text-text transition-colors flex items-center justify-center",
    "disabled:opacity-40 disabled:cursor-not-allowed",
  );

  return (
    <div className="flex items-center justify-center gap-2 text-xs text-text-dim">
      <button
        type="button"
        onClick={goPrev}
        disabled={atFirst}
        className={btn}
        aria-label="Previous page"
      >
        <ChevronLeft size={14} />
      </button>
      <span className="tabular-nums px-2">
        Page {currentPage + 1} / {total}
      </span>
      <button
        type="button"
        onClick={goNext}
        disabled={atLast}
        className={btn}
        aria-label="Next page"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
