"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

const ROWS: [string, string][] = [
  ["Space", "Play / Pause"],
  ["← / →", "Previous / Next word"],
  ["↑ / ↓", "Speed up / Slow down"],
  ["R", "Restart from beginning"],
  ["Esc", "Close drawer or dialog"],
];

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      onClick={onClose}
      aria-hidden
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium text-text">
            Keyboard shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-text-dim hover:text-text"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <ul className="text-sm divide-y divide-border">
          {ROWS.map(([k, v]) => (
            <li
              key={k}
              className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
            >
              <span className="text-text-dim">{v}</span>
              <kbd className="px-2 py-0.5 rounded bg-surface-2 border border-border font-mono text-xs text-text">
                {k}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
