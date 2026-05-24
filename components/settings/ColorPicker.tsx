"use client";

import { useSettingsStore } from "@/store/settingsStore";
import { THEME_COLOR_PRESETS } from "@/lib/accent";
import { cn } from "@/lib/utils";

export function ColorPicker() {
  const current = useSettingsStore((s) => s.anchorColor);
  const setAnchorColor = useSettingsStore((s) => s.setAnchorColor);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {THEME_COLOR_PRESETS.map(({ id, hex, label }) => {
        const active = current === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setAnchorColor(id)}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className={cn(
              "w-7 h-7 rounded-full border-2 transition-transform",
              active ? "scale-110" : "hover:scale-105 opacity-80",
            )}
            style={{
              backgroundColor: hex,
              borderColor: active ? "var(--text)" : "var(--border)",
            }}
          />
        );
      })}
    </div>
  );
}
