"use client";

import { Minus, Plus } from "lucide-react";
import { useSettingsStore, WPM_MAX, WPM_MIN, WPM_STEP } from "@/store/settingsStore";

export function SpeedControl() {
  const wpm = useSettingsStore((s) => s.wpm);
  const bumpWpm = useSettingsStore((s) => s.bumpWpm);

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-border bg-surface-2 px-2 py-1.5">
      <button
        type="button"
        onClick={() => bumpWpm(-WPM_STEP)}
        disabled={wpm <= WPM_MIN}
        className="w-8 h-8 rounded-full flex items-center justify-center text-text-dim hover:text-text hover:bg-surface transition-colors disabled:opacity-40"
        aria-label="Decrease speed"
      >
        <Minus size={16} />
      </button>
      <div className="min-w-[88px] text-center tabular-nums">
        <span className="text-text font-medium">{wpm}</span>
        <span className="text-text-dim text-xs ml-1">WPM</span>
      </div>
      <button
        type="button"
        onClick={() => bumpWpm(WPM_STEP)}
        disabled={wpm >= WPM_MAX}
        className="w-8 h-8 rounded-full flex items-center justify-center text-text-dim hover:text-text hover:bg-surface transition-colors disabled:opacity-40"
        aria-label="Increase speed"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
