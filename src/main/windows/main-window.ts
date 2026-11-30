import { BrowserWindow } from "electron";
import path from "node:path";

import { IS_MAC } from "../consts";
import { loadWindow } from "./load-window-helper";

let mainWindow: BrowserWindow | null = null;

export function createMainWindow() {
  if (mainWindow) {
    return mainWindow;
  }

  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,
    frame: IS_MAC ? false : true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  loadWindow(mainWindow, "home");

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  mainWindow.once("closed", () => {
    mainWindow = null;
  });

  return mainWindow;
}
