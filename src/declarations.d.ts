/// <reference types="@electron-forge/plugin-vite/forge-vite-env" />

import type {
  AiAction,
  AiEvent,
  AiRunResponse,
  AiStatus,
} from "./types/ai";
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
  aiAction: (
    action: AiAction,
    payload?: unknown,
  ) => Promise<AiStatus | AiRunResponse | void>;
  onAiEvent: (callback: (event: AiEvent) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}
