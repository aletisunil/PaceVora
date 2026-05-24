"use client";

import { useReaderStore } from "@/store/readerStore";
import { useSettingsStore } from "@/store/settingsStore";
import { WordToken } from "./WordToken";
import { cn } from "@/lib/utils";

export function ReaderDisplay() {
  const tokens = useReaderStore((s) => s.tokens);
  const index = useReaderStore((s) => s.index);
  const wordsShown = useSettingsStore((s) => s.wordsShown);
  const layout = useSettingsStore((s) => s.layout);
  const readingAnchor = useSettingsStore((s) => s.readingAnchor);
  const focusGuides = useSettingsStore((s) => s.focusGuides);

  const chunk = tokens.slice(index, index + wordsShown);

  return (
    <div
      className={cn(
        "relative w-full rounded-3xl border border-border bg-surface",
        "flex items-center justify-center",
        "px-8 py-16 sm:py-24 min-h-[280px] sm:min-h-[360px]",
        "overflow-hidden",
      )}
    >
      {/* Focus guide ticks — anchored at horizontal center */}
      {focusGuides && readingAnchor && (
        <>
          <div
            aria-hidden
            className="absolute left-1/2 -translate-x-1/2 top-6 sm:top-8 h-6 w-px bg-accent/70"
            style={{ boxShadow: "0 0 8px var(--accent-glow)" }}
          />
          <div
            aria-hidden
            className="absolute left-1/2 -translate-x-1/2 bottom-6 sm:bottom-8 h-6 w-px bg-accent/70"
            style={{ boxShadow: "0 0 8px var(--accent-glow)" }}
          />
        </>
      )}

      {tokens.length === 0 ? (
        <div className="text-center text-text-dim">
          <p className="text-lg">No text loaded yet.</p>
          <p className="text-sm mt-2">Paste text, import a URL, or upload a .txt file to begin.</p>
        </div>
      ) : layout === "vertical" || wordsShown === 1 ? (
        <div
          className={cn(
            "flex items-center justify-center",
            layout === "vertical" ? "flex-col gap-2" : "gap-4",
            "w-full",
          )}
        >
          {chunk.map((tok, i) => (
            <WordToken
              key={`${index + i}-${tok.charIndex}`}
              token={tok}
              anchored={readingAnchor && i === 0}
            />
          ))}
        </div>
      ) : (
        <div className="flex items-baseline justify-center gap-4 w-full">
          {chunk.map((tok, i) => (
            <WordToken
              key={`${index + i}-${tok.charIndex}`}
              token={tok}
              anchored={readingAnchor && i === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
