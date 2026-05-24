"use client";

import { useEffect } from "react";
import { useSettingsStore, WPM_STEP } from "@/store/settingsStore";

interface KeyboardShortcutsProps {
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onRestart: () => void;
}

export function KeyboardShortcuts({
  onPlayPause,
  onNext,
  onPrev,
  onRestart,
}: KeyboardShortcutsProps) {
  const bumpWpm = useSettingsStore((s) => s.bumpWpm);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const editable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable;
      if (editable) return;

      switch (e.key) {
        case " ":
          e.preventDefault();
          onPlayPause();
          break;
        case "ArrowLeft":
          e.preventDefault();
          onPrev();
          break;
        case "ArrowRight":
          e.preventDefault();
          onNext();
          break;
        case "ArrowUp":
          e.preventDefault();
          bumpWpm(WPM_STEP);
          break;
        case "ArrowDown":
          e.preventDefault();
          bumpWpm(-WPM_STEP);
          break;
        case "r":
        case "R":
          e.preventDefault();
          onRestart();
          break;
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onPlayPause, onNext, onPrev, onRestart, bumpWpm]);

  return null;
}
