"use client";

import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useReaderStore } from "@/store/readerStore";
import { ProgressScrubber } from "./ProgressScrubber";
import { SpeedControl } from "./SpeedControl";
import { cn } from "@/lib/utils";

interface ControlBarProps {
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRestart: () => void;
  onSeek: (i: number) => void;
  leftSlot?: React.ReactNode;
}

export function ControlBar({
  onPlayPause,
  onNext,
  onPrev,
  onRestart,
  onSeek,
  leftSlot,
}: ControlBarProps) {
  const tokens = useReaderStore((s) => s.tokens);
  const index = useReaderStore((s) => s.index);
  const isPlaying = useReaderStore((s) => s.isPlaying);

  const total = tokens.length;
  const current = total === 0 ? 0 : index + 1;
  const pct =
    total > 1 ? Math.round((index / (total - 1)) * 100) : 0;
  const disabled = total === 0;

  return (
    <div className="w-full rounded-3xl border border-border bg-surface p-5 space-y-4">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-3 text-text-dim">
          <span className="text-text font-medium tabular-nums">{pct}%</span>
          <span className="tabular-nums">
            Word {current} of {total}
          </span>
        </div>
        <button
          type="button"
          onClick={onRestart}
          disabled={disabled}
          className="text-text-dim hover:text-text transition-colors disabled:opacity-40"
          aria-label="Restart"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      <ProgressScrubber onSeek={onSeek} />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center justify-center sm:justify-start gap-2 w-full sm:w-auto sm:flex-1 sm:min-w-0">
          {leftSlot}
        </div>

        <div className="flex items-center justify-center gap-2 shrink-0 order-first sm:order-none">
          <button
            type="button"
            onClick={onPrev}
            disabled={disabled || index === 0}
            className="w-10 h-10 rounded-full border border-border bg-surface-2 text-text hover:bg-surface transition-colors disabled:opacity-40 flex items-center justify-center"
            aria-label="Previous word"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={onPlayPause}
            disabled={disabled}
            className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center transition-transform",
              "bg-accent text-bg accent-glow hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100",
            )}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={22} fill="currentColor" />
            ) : (
              <Play size={22} fill="currentColor" />
            )}
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={disabled || index >= total - 1}
            className="w-10 h-10 rounded-full border border-border bg-surface-2 text-text hover:bg-surface transition-colors disabled:opacity-40 flex items-center justify-center"
            aria-label="Next word"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="flex items-center justify-center sm:justify-end gap-2 w-full sm:w-auto sm:flex-1 sm:min-w-0">
          <SpeedControl />
        </div>
      </div>
    </div>
  );
}
