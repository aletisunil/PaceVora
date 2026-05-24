"use client";

import { useEffect } from "react";
import { Minus, Plus, X } from "lucide-react";
import {
  useSettingsStore,
  WPM_MAX,
  WPM_MIN,
  WPM_STEP,
} from "@/store/settingsStore";
import { ThemeSelector } from "./ThemeSelector";
import { AccentPicker } from "./AccentPicker";
import { ColorPicker } from "./ColorPicker";
import type { Layout, WordSize, WordsShown } from "@/types";
import { cn } from "@/lib/utils";

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
}

function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="min-w-0">
        <div className="text-sm text-text">{label}</div>
        {hint && <div className="text-xs text-text-dim mt-0.5">{hint}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({
  value,
  onChange,
  ariaLabel,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={ariaLabel}
      onClick={() => onChange(!value)}
      className={cn(
        "relative w-10 h-6 rounded-full transition-colors",
        value ? "bg-accent" : "bg-surface-2 border border-border",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-bg transition-transform",
          value ? "translate-x-4" : "translate-x-0",
        )}
        style={{ backgroundColor: value ? "var(--bg)" : "var(--text-dim)" }}
      />
    </button>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-lg bg-surface-2 border border-border p-0.5">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={String(o.id)}
            type="button"
            onClick={() => onChange(o.id)}
            className={cn(
              "px-3 py-1 text-xs rounded-md transition-colors",
              active ? "bg-accent text-bg" : "text-text-dim hover:text-text",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Dropdown<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-sm text-text"
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function SettingsDrawer({ open, onClose }: SettingsDrawerProps) {
  const s = useSettingsStore();

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/50 transition-opacity",
          open ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
        onClick={onClose}
        aria-hidden
      />
      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Settings"
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-full sm:w-[380px] bg-surface border-r border-border",
          "transition-transform duration-200 ease-out",
          "flex flex-col",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm tracking-[0.2em] text-text-dim font-medium">
            SETTINGS
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-text-dim hover:text-text transition-colors"
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          {/* Speed */}
          <section>
            <h3 className="text-xs tracking-widest text-text-dim mb-2">
              READING
            </h3>
            <Row label="Speed" hint={`${WPM_MIN}–${WPM_MAX} WPM`}>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => s.bumpWpm(-WPM_STEP)}
                  disabled={s.wpm <= WPM_MIN}
                  className="w-7 h-7 rounded-md bg-surface-2 border border-border flex items-center justify-center text-text-dim hover:text-text disabled:opacity-40"
                  aria-label="Decrease speed"
                >
                  <Minus size={14} />
                </button>
                <span className="tabular-nums text-sm min-w-[68px] text-center">
                  {s.wpm} WPM
                </span>
                <button
                  type="button"
                  onClick={() => s.bumpWpm(WPM_STEP)}
                  disabled={s.wpm >= WPM_MAX}
                  className="w-7 h-7 rounded-md bg-surface-2 border border-border flex items-center justify-center text-text-dim hover:text-text disabled:opacity-40"
                  aria-label="Increase speed"
                >
                  <Plus size={14} />
                </button>
              </div>
            </Row>
            <Row label="Words shown" hint="Anchor applies to the first word">
              <Segmented<WordsShown>
                value={s.wordsShown}
                onChange={(v) => s.setWordsShown(v)}
                options={[
                  { id: 1, label: "1" },
                  { id: 2, label: "2" },
                  { id: 3, label: "3" },
                  { id: 4, label: "4" },
                  { id: 5, label: "5" },
                ]}
              />
            </Row>
            <Row label="Layout">
              <Dropdown<Layout>
                ariaLabel="Layout"
                value={s.layout}
                onChange={(v) => s.setLayout(v)}
                options={[
                  { id: "horizontal", label: "Horizontal" },
                  { id: "vertical", label: "Vertical" },
                ]}
              />
            </Row>
            <Row label="Word size">
              <Dropdown<WordSize>
                ariaLabel="Word size"
                value={s.wordSize}
                onChange={(v) => s.setWordSize(v)}
                options={[
                  { id: "small", label: "Small" },
                  { id: "normal", label: "Normal" },
                  { id: "large", label: "Large" },
                  { id: "xlarge", label: "X-Large" },
                ]}
              />
            </Row>
          </section>

          {/* Anchor / focus */}
          <section>
            <h3 className="text-xs tracking-widest text-text-dim mb-2">
              FOCUS
            </h3>
            <Row label="Reading anchor" hint="Fix ORP letter at center">
              <Toggle
                value={s.readingAnchor}
                onChange={s.setReadingAnchor}
                ariaLabel="Reading anchor"
              />
            </Row>
            <Row label="Highlight anchor letter">
              <Toggle
                value={s.highlightAnchorLetter}
                onChange={s.setHighlightAnchorLetter}
                ariaLabel="Highlight anchor letter"
              />
            </Row>
            <Row label="Anchor letter color">
              <ColorPicker />
            </Row>
            <Row label="Focus guides" hint="Tick marks above and below">
              <Toggle
                value={s.focusGuides}
                onChange={s.setFocusGuides}
                ariaLabel="Focus guides"
              />
            </Row>
          </section>

          {/* Pacing */}
          <section>
            <h3 className="text-xs tracking-widest text-text-dim mb-2">
              PACING
            </h3>
            <Row label="Pause at punctuation" hint="Extra time after . ! ?">
              <Toggle
                value={s.pauseAtPunctuation}
                onChange={s.setPauseAtPunctuation}
                ariaLabel="Pause at punctuation"
              />
            </Row>
            <Row label="Slow on long words" hint="Words longer than 8 letters">
              <Toggle
                value={s.slowOnLongWords}
                onChange={s.setSlowOnLongWords}
                ariaLabel="Slow on long words"
              />
            </Row>
          </section>
        </div>

        {/* Theme — pinned bottom */}
        <div className="px-5 py-4 border-t border-border space-y-3">
          <h3 className="text-xs tracking-widest text-text-dim">THEME</h3>
          <ThemeSelector />
          <Row label="Theme color">
            <AccentPicker />
          </Row>
        </div>
      </aside>
    </>
  );
}
