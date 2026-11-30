import { SYSTEM_INFO_CHANNEL } from "@/types/channels";
import { ipcMain } from "electron";
import { handleSystemAction } from "../utils/system-handlers";

export function systemIpcInit() {
  ipcMain.handle(SYSTEM_INFO_CHANNEL, handleSystemAction);
}
