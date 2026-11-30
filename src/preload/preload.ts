import { contextBridge, ipcRenderer } from "electron";
import { WindowAction } from "../types/window-action";
import {
  CHANGE_TITLE_CHANNEL,
  CLIPBOARD_ACTION_CHANNEL,
  CLIPBOARD_UPDATE_CHANNEL,
  SETTING_ACTION_CHANNEL,
  SYSTEM_INFO_CHANNEL,
  WINDOW_ACTION_CHANNEL,
} from "../types/channels";
import { ClipboardAction } from "../types/clipboard";
import { SettingAction, SettingKey, SettingValue } from "../types/setting";
import { SystemAction } from "../types/system";

contextBridge.exposeInMainWorld("electronAPI", {
  windowAction: (action: WindowAction) =>
    ipcRenderer.send(WINDOW_ACTION_CHANNEL, action),

  clipboardAction: (action: ClipboardAction, historyId?: number) =>
    ipcRenderer.invoke(CLIPBOARD_ACTION_CHANNEL, action, historyId),

  onUpdateClipboard: (callback: () => void) => {
    const listener = () => callback();
    ipcRenderer.on(CLIPBOARD_UPDATE_CHANNEL, listener);

    return () => ipcRenderer.removeListener(CLIPBOARD_UPDATE_CHANNEL, listener);
  },

  changeWindowTitle: (title: string) =>
    ipcRenderer.send(CHANGE_TITLE_CHANNEL, title),

  settingAction: (
    action: SettingAction,
    settingKey: SettingKey,
    settingValue?: SettingValue,
  ) =>
    ipcRenderer.invoke(
      SETTING_ACTION_CHANNEL,
      action,
      settingKey,
      settingValue,
    ),

  systemAction: (action: SystemAction) =>
    ipcRenderer.invoke(SYSTEM_INFO_CHANNEL, action),
});
