"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useReaderStore } from "@/store/readerStore";
import { cn } from "@/lib/utils";

interface PreviewPaneProps {
  onJump: (i: number) => void;
}

const WINDOW_BEFORE = 60;
const WINDOW_AFTER = 140;

export function PreviewPane({ onJump }: PreviewPaneProps) {
  const tokens = useReaderStore((s) => s.tokens);
  const index = useReaderStore((s) => s.index);
  const [collapsed, setCollapsed] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const currentRef = useRef<HTMLSpanElement | null>(null);

  const { windowStart, visible } = useMemo(() => {
    if (tokens.length === 0) return { windowStart: 0, visible: [] as typeof tokens };
    const start = Math.max(0, index - WINDOW_BEFORE);
    const end = Math.min(tokens.length, index + WINDOW_AFTER);
    return { windowStart: start, visible: tokens.slice(start, end) };
  }, [tokens, index]);

  useEffect(() => {
    if (!autoScroll || collapsed) return;
    if (currentRef.current && scrollRef.current) {
      const c = currentRef.current;
      const s = scrollRef.current;
      const cTop = c.offsetTop - s.offsetTop;
      const target = cTop - s.clientHeight / 2 + c.clientHeight / 2;
      s.scrollTo({ top: target, behavior: "smooth" });
    }
  }, [index, autoScroll, collapsed]);

  return (
    <div className="w-full rounded-2xl border border-border bg-surface">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <div className="flex items-center gap-3">
          <span className="text-xs tracking-[0.2em] text-text-dim font-medium">
            PREVIEW
          </span>
          <button
            type="button"
            onClick={() => setAutoScroll((v) => !v)}
            className={cn(
              "text-[10px] font-medium px-2 py-0.5 rounded-full border transition-colors",
              autoScroll
                ? "border-accent text-accent"
                : "border-border text-text-dim",
            )}
          >
            AUTO
          </button>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="text-text-dim hover:text-text transition-colors"
          aria-label={collapsed ? "Expand preview" : "Collapse preview"}
        >
          {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
      </div>
      {!collapsed && (
        <div
          ref={scrollRef}
          className="max-h-48 sm:max-h-56 overflow-y-auto px-5 py-4 leading-relaxed text-text-dim"
        >
          {tokens.length === 0 ? (
            <p className="text-sm italic">No text yet.</p>
          ) : (
            <p className="text-sm sm:text-base">
              {visible.map((tok, i) => {
                const realIdx = windowStart + i;
                const isCurrent = realIdx === index;
                return (
                  <span key={realIdx}>
                    <span
                      ref={isCurrent ? currentRef : undefined}
                      onClick={() => onJump(realIdx)}
                      className={cn(
                        "cursor-pointer rounded px-0.5 transition-colors",
                        isCurrent
                          ? "bg-accent/20 text-text font-medium"
                          : "hover:text-text",
                      )}
                    >
                      {tok.text}
                    </span>{" "}
                  </span>
                );
              })}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
