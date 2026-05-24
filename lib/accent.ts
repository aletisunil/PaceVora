import type { ThemeColor } from "@/types";

export interface ThemeColorPreset {
  id: ThemeColor;
  label: string;
  hex: string;
  glow: string;
}

export const THEME_COLOR_PRESETS: ThemeColorPreset[] = [
  { id: "blue",  label: "Blue",  hex: "#3b82f6", glow: "rgba(59, 130, 246, 0.4)" },
  { id: "cyan",  label: "Cyan",  hex: "#22d3ee", glow: "rgba(34, 211, 238, 0.35)" },
  { id: "amber", label: "Amber", hex: "#f59e0b", glow: "rgba(245, 158, 11, 0.35)" },
  { id: "green", label: "Green", hex: "#22c55e", glow: "rgba(34, 197, 94, 0.35)" },
  { id: "red",   label: "Red",   hex: "#ef4444", glow: "rgba(239, 68, 68, 0.35)" },
  { id: "white", label: "White", hex: "#f5f5f5", glow: "rgba(245, 245, 245, 0.3)" },
];

export const ACCENT_PRESETS = THEME_COLOR_PRESETS;
