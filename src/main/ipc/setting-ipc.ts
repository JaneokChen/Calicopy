import { ipcMain } from "electron";

import { SETTING_ACTION_CHANNEL } from "@/types/channels";
import { handleSettingAction } from "../utils/setting-handlers";

export function settingIpcInit() {
  ipcMain.handle(SETTING_ACTION_CHANNEL, handleSettingAction);
}
