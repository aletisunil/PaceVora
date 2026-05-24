"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/store/settingsStore";
import { ACCENT_PRESETS } from "@/lib/accent";

export function ThemeApplier() {
  const theme = useSettingsStore((s) => s.theme);
  const anchorColor = useSettingsStore((s) => s.anchorColor);
  const accentColor = useSettingsStore((s) => s.accentColor);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-anchor", anchorColor);
  }, [anchorColor]);

  useEffect(() => {
    const root = document.documentElement;
    const preset = ACCENT_PRESETS.find((p) => p.id === accentColor);
    if (!preset) {
      root.style.removeProperty("--accent");
      root.style.removeProperty("--accent-glow");
    } else {
      root.style.setProperty("--accent", preset.hex);
      root.style.setProperty("--accent-glow", preset.glow);
    }
  }, [accentColor]);

  return null;
}
