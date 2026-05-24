"use client";

import { useSettingsStore } from "@/store/settingsStore";
import type { Token } from "@/types";
import { cn } from "@/lib/utils";

interface WordTokenProps {
  token: Token;
  anchored?: boolean;
}

const SIZE_CLASS = {
  small: "text-3xl sm:text-4xl",
  normal: "text-5xl sm:text-6xl",
  large: "text-6xl sm:text-7xl",
  xlarge: "text-7xl sm:text-8xl",
} as const;

export function WordToken({ token, anchored = true }: WordTokenProps) {
  const wordSize = useSettingsStore((s) => s.wordSize);
  const highlight = useSettingsStore((s) => s.highlightAnchorLetter);
  const sizeClass = SIZE_CLASS[wordSize];

  const idx = Math.min(token.orpIndex, token.text.length - 1);
  const before = token.text.slice(0, idx);
  const orpChar = token.text.slice(idx, idx + 1);
  const after = token.text.slice(idx + 1);

  if (!anchored) {
    return (
      <span className={cn("reader-word tracking-tight whitespace-pre", sizeClass)}>
        {before}
        <span
          style={{ color: highlight ? "var(--anchor)" : undefined }}
          className={highlight ? "font-semibold" : undefined}
        >
          {orpChar}
        </span>
        {after}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "reader-word tracking-tight",
        "grid items-baseline",
        sizeClass,
      )}
      style={{ gridTemplateColumns: "1fr auto 1fr" }}
    >
      <span className="text-right whitespace-pre">{before}</span>
      <span
        className={highlight ? "font-semibold" : undefined}
        style={{ color: highlight ? "var(--anchor)" : undefined }}
      >
        {orpChar}
      </span>
      <span className="text-left whitespace-pre">{after}</span>
    </span>
  );
}
