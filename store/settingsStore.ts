"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AccentColor,
  AnchorColor,
  Layout,
  Settings,
  ThemeName,
  WordSize,
  WordsShown,
} from "@/types";
import { clamp } from "@/lib/utils";

interface SettingsState extends Settings {
  setWpm: (wpm: number) => void;
  bumpWpm: (delta: number) => void;
  setWordsShown: (n: WordsShown) => void;
  setLayout: (l: Layout) => void;
  setWordSize: (s: WordSize) => void;
  setReadingAnchor: (v: boolean) => void;
  setHighlightAnchorLetter: (v: boolean) => void;
  setAnchorColor: (c: AnchorColor) => void;
  setAccentColor: (c: AccentColor) => void;
  setFocusGuides: (v: boolean) => void;
  setPauseAtPunctuation: (v: boolean) => void;
  setSlowOnLongWords: (v: boolean) => void;
  setTheme: (t: ThemeName) => void;
  reset: () => void;
}

const DEFAULTS: Settings = {
  wpm: 350,
  wordsShown: 1,
  layout: "horizontal",
  wordSize: "normal",
  readingAnchor: true,
  highlightAnchorLetter: true,
  anchorColor: "blue",
  accentColor: "blue",
  focusGuides: true,
  pauseAtPunctuation: true,
  slowOnLongWords: true,
  theme: "midnight",
};

export const WPM_MIN = 100;
export const WPM_MAX = 1000;
export const WPM_STEP = 25;

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setWpm: (wpm) =>
        set({
          wpm: clamp(
            Math.round(wpm / WPM_STEP) * WPM_STEP,
            WPM_MIN,
            WPM_MAX,
          ),
        }),
      bumpWpm: (delta) =>
        set((s) => ({
          wpm: clamp(s.wpm + delta, WPM_MIN, WPM_MAX),
        })),
      setWordsShown: (n) => set({ wordsShown: n }),
      setLayout: (layout) => set({ layout }),
      setWordSize: (wordSize) => set({ wordSize }),
      setReadingAnchor: (v) => set({ readingAnchor: v }),
      setHighlightAnchorLetter: (v) => set({ highlightAnchorLetter: v }),
      setAnchorColor: (c) => set({ anchorColor: c }),
      setAccentColor: (c) => set({ accentColor: c }),
      setFocusGuides: (v) => set({ focusGuides: v }),
      setPauseAtPunctuation: (v) => set({ pauseAtPunctuation: v }),
      setSlowOnLongWords: (v) => set({ slowOnLongWords: v }),
      setTheme: (t) => set({ theme: t }),
      reset: () => set({ ...DEFAULTS }),
    }),
    {
      name: "paceread:settings",
      version: 3,
      migrate: (persisted: unknown) => {
        const s = (persisted ?? {}) as Partial<Settings>;
        const valid: ReadonlyArray<Settings["anchorColor"]> = [
          "blue",
          "cyan",
          "amber",
          "green",
          "red",
          "white",
        ];
        const coerce = (v: unknown): Settings["anchorColor"] =>
          valid.includes(v as Settings["anchorColor"])
            ? (v as Settings["anchorColor"])
            : "blue";
        return {
          ...DEFAULTS,
          ...s,
          anchorColor: coerce(s.anchorColor),
          accentColor: coerce(s.accentColor),
        } as Settings;
      },
    },
  ),
);
