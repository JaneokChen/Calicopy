/// <reference types="@electron-forge/plugin-vite/forge-vite-env" />

import { ClipboardAction, ClipboardHistory } from "./types/clipboard";
import { SettingAction, SettingKey, SettingValue } from "./types/setting";
import { SystemAction } from "./types/system";
import { WindowAction } from "./types/window-action";

export interface IElectronAPI {
  windowAction: (action: WindowAction) => void;
  clipboardAction: (
    action: ClipboardAction,
    historyId?: number,
  ) => Promise<void | ClipboardHistory[] | boolean>;
  onUpdateClipboard: (callback: () => void) => () => void;
  changeWindowTitle: (title: string) => void;
  settingAction: (
    action: SettingAction,
    settingkey: SettingKey,
    settingValue?: SettingValue,
  ) => Promise<void | SettingValue>;
  systemAction: (action: SystemAction) => Promise<void | NodeJS.Platform>;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
