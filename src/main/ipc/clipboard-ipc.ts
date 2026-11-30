import { ipcMain } from "electron";

import { CLIPBOARD_ACTION_CHANNEL } from "@/types/channels";
import { handleClipboardAction } from "../utils/clipboard-handlers";

export function clipboardIpcInit() {
  ipcMain.handle(CLIPBOARD_ACTION_CHANNEL, handleClipboardAction);
}
