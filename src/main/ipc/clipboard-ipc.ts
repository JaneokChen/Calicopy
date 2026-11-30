import { CLIPBOARD_UPDATE_CHANNEL } from "@/types/channels";
import { ipcMain } from "electron";
import { handleClipboardAction } from "../utils/clipboard-handlers";

export function clipboardIpcInit() {
  ipcMain.handle(CLIPBOARD_UPDATE_CHANNEL, handleClipboardAction);
}
