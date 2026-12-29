import { IpcMainInvokeEvent } from "electron";
import Store, { Schema } from "electron-store";

import { Setting, SettingAction, SettingKey, SettingValue } from "@/types/setting";
import { MAX_HISTORY_RANGE, validateSetting } from "./setting-validate";

const schema: Schema<Setting> = {
  isMonitorStop: {
    type: "boolean",
    default: false,
  },
  maxHistory: {
    type: "number",
    minimum: MAX_HISTORY_RANGE.min,
    maximum: MAX_HISTORY_RANGE.max,
    default: MAX_HISTORY_RANGE.default,
  },
};

const store = new Store({
  schema,
});

// TODO
export function loadAppConfig() {
  const isMonitorStop = store.get("isMonitorStop");

  if (isMonitorStop === null || isMonitorStop === undefined) {
    store.set("isMonitorStop", false);
  }
  return store.store;
}

export function getMaxHistory(): number {
  return store.get("maxHistory");
}

export function handleSettingAction(
  _event: IpcMainInvokeEvent,
  action: SettingAction,
  settingKey: SettingKey,
  settingValue?: SettingValue,
) {
  if (action === SettingAction.GET_SETTING) {
    return store.get(settingKey);
  }

  if (action === SettingAction.SET_SETTING && settingValue !== undefined) {
    const validation = validateSetting(settingKey, settingValue);

    if (!validation.ok) {
      return { ok: false, error: validation.error };
    }

    return store.set(settingKey, validation.value);
  }
}
