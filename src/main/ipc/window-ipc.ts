import { ipcMain } from "electron";
import {
  handleWindowAction,
  handleChangeWindowTitle,
} from "@/main/utils/window-utils";

import { CHANGE_TITLE_CHANNEL, WINDOW_ACTION_CHANNEL } from "@/types/channels";

export function windowIpcInit() {
  ipcMain.on(WINDOW_ACTION_CHANNEL, handleWindowAction);
  ipcMain.on(CHANGE_TITLE_CHANNEL, handleChangeWindowTitle);
}
