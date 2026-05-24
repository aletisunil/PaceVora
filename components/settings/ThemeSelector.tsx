"use client";

import { Moon, Flame, Sun, Sparkles } from "lucide-react";
import { useSettingsStore } from "@/store/settingsStore";
import type { ThemeName } from "@/types";
import { cn } from "@/lib/utils";

const THEMES: { id: ThemeName; label: string; Icon: typeof Moon }[] = [
  { id: "midnight", label: "Midnight", Icon: Moon },
  { id: "candle", label: "Candle", Icon: Flame },
  { id: "daylight", label: "Daylight", Icon: Sun },
  { id: "cosmos", label: "Cosmos", Icon: Sparkles },
];

export function ThemeSelector() {
  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  return (
    <div className="grid grid-cols-4 gap-2">
      {THEMES.map(({ id, label, Icon }) => {
        const active = theme === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setTheme(id)}
            className={cn(
              "flex flex-col items-center gap-1.5 rounded-xl border py-3 transition-colors",
              active
                ? "border-accent bg-accent/10 text-text"
                : "border-border bg-surface-2 text-text-dim hover:text-text",
            )}
            aria-pressed={active}
            aria-label={label}
          >
            <Icon size={18} />
            <span className="text-[11px] font-medium">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
