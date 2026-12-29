import type { Setting, SettingKey, SettingValue } from "@/types/setting";

export const MAX_HISTORY_RANGE = { min: 10, max: 10000, default: 500 } as const;

const SETTING_KEYS: readonly SettingKey[] = ["isMonitorStop", "theme", "maxHistory"];
const THEMES: readonly Setting["theme"][] = ["dark", "light", "system"];

export type SettingValidation = { ok: true; value: SettingValue } | { ok: false; error: string };

/**
 * Validates an untrusted setting write from the renderer.
 * Pure: no electron-store dependency, so it can be tested directly.
 */
export function validateSetting(key: unknown, value: unknown): SettingValidation {
  if (typeof key !== "string" || !SETTING_KEYS.includes(key as SettingKey)) {
    return { ok: false, error: `Unknown setting: ${String(key)}` };
  }

  switch (key as SettingKey) {
    case "isMonitorStop":
      if (typeof value !== "boolean") {
        return { ok: false, error: "isMonitorStop must be a boolean." };
      }
      return { ok: true, value };

    case "theme":
      if (typeof value !== "string" || !THEMES.includes(value as Setting["theme"])) {
        return { ok: false, error: "theme must be dark, light or system." };
      }
      return { ok: true, value: value as Setting["theme"] };

    case "maxHistory": {
      const { min, max } = MAX_HISTORY_RANGE;

      if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) {
        return { ok: false, error: `maxHistory must be an integer from ${min} to ${max}.` };
      }
      return { ok: true, value };
    }
  }
}
