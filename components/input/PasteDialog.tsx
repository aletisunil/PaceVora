"use client";

import { useEffect, useRef, useState } from "react";
import { ClipboardPaste, X } from "lucide-react";
import { useReaderStore } from "@/store/readerStore";
import { cn } from "@/lib/utils";

interface PasteDialogProps {
  onClose: () => void;
}

export function PasteDialog({ onClose }: PasteDialogProps) {
  const setText = useReaderStore((s) => s.setText);
  const currentText = useReaderStore.getState().text;
  const [value, setValue] = useState(currentText || "");
  const taRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => taRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = () => {
    if (!value.trim()) return;
    setText(value);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/60 px-4 pt-12 sm:pt-0"
      onClick={onClose}
      aria-hidden
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Paste text"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardPaste size={18} className="text-accent" />
            <h2 className="text-lg font-medium text-text">Paste text</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-dim hover:text-text"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Paste any text — article, email, notes — and start reading."
          className="w-full h-64 rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm text-text placeholder:text-text-dim resize-none"
        />
        <div className="flex items-center justify-between">
          <span className="text-xs text-text-dim">
            {value.trim().split(/\s+/).filter(Boolean).length} words
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-sm text-text-dim hover:text-text rounded-md"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={!value.trim()}
              className={cn(
                "px-4 py-1.5 text-sm rounded-md bg-accent text-bg font-medium",
                "disabled:opacity-50",
              )}
            >
              Load text
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
