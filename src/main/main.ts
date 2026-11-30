import { app, BrowserWindow, clipboard, ipcMain } from "electron";
import path from "node:path";
import started from "electron-squirrel-startup";
import { ClipboardWatcherJs } from "@crosscopy/clipboard";
import { createMainWindow } from "./windows/main-window";
import { IS_MAC } from "./consts";
import { initTray } from "./tray";
import { initAppMenu } from "./app-menu";
import { windowIpcInit } from "./ipc/window-ipc";
import { clipboardIpcInit } from "./ipc/clipboard-ipc";
import { settingIpcInit } from "./ipc/setting-ipc";
import { systemIpcInit } from "./ipc/system-ipc";
import { loadAppConfig } from "./utils/setting-handlers";
import { registerMainWindow, startMonitor } from "./utils/clipboard-handlers";

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

let watcher: ClipboardWatcherJs | undefined;

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  const mainWindow = createMainWindow();

  registerMainWindow(mainWindow);

  initTray();
  initAppMenu();
  windowIpcInit();
  clipboardIpcInit();
  settingIpcInit();
  systemIpcInit();

  const appConfig = loadAppConfig();

  if (!appConfig.isMonitorStop) {
    watcher = startMonitor();
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  if (!IS_MAC) {
    watcher?.stop();
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
