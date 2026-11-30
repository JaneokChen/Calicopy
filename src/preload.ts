// oxlint-disable eslint-plugin-unicorn/no-empty-file
// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

import { contextBridge, ipcRenderer } from "electron";
import { WindowAction } from "./types/window-action";
import {
  CHANGE_TITLE_CHANNEL,
  CLIPBOARD_ACTION_CHANNEL,
  CLIPBOARD_UPDATE_CHANNEL,
  SETTING_ACTION_CHANNEL,
  SYSTEM_INFO_CHANNEL,
  WINDOW_ACTION_CHANNEL,
} from "./types/channels";
import { ClipboardAction } from "./types/clipboard";
import { SettingAction, SettingKey, SettingValue } from "./types/setting";
import { SystemAction } from "./types/system";

contextBridge.exposeInMainWorld("electronAPI", {
  windowAction: (action: WindowAction) =>
    ipcRenderer.send(WINDOW_ACTION_CHANNEL, action),

  clipboardAction: (action: ClipboardAction, historyId?: number) =>
    ipcRenderer.invoke(CLIPBOARD_ACTION_CHANNEL, action, historyId),

  onUpdateClipboard: (callback: () => void) =>
    ipcRenderer.on(CLIPBOARD_UPDATE_CHANNEL, () => callback()),

  changeWindowTitle: (title: string) =>
    ipcRenderer.send(CHANGE_TITLE_CHANNEL, title),

  settingAction: (
    action: SettingAction,
    settingKey: SettingKey,
    settingValue: SettingValue,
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
