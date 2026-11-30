import { BrowserWindow, IpcMainInvokeEvent, app } from "electron";
import { DatabaseSync } from "node:sqlite";

import { ClipboardAction, ClipboardHistory } from "@/types/clipboard";
import { ClipboardWatcherJs, startWatch, getText } from "@crosscopy/clipboard";
import { CLIPBOARD_UPDATE_CHANNEL } from "@/types/channels";

const userDataDir = app.getPath("userData");
const database = new DatabaseSync(`${userDataDir}/clipboard_history.db`);

let mainWindow: BrowserWindow | null = null;
let watcher: ClipboardWatcherJs | null = null;
let ignoredClipboardText: string | null = null;

export function registerMainWindow(window: BrowserWindow) {
  // TODO
  mainWindow = window;
  window.on("closed", () => {
    mainWindow = null;
  });
}

// TODO
const insertClipboardHistory = database.prepare(
  "INSERT INTO clipboard_history (content) VALUES (?)",
);

const queryClipboardHistory = database.prepare(
  "SELECT * FROM clipboard_history ORDER BY created_at DESC",
);

export function startMonitor() {
  if (watcher) {
    return watcher;
  }

  watcher = startWatch(async () => {
    const text = await getText();

    if (ignoredClipboardText) {
      const ignoredText = ignoredClipboardText;
      ignoredClipboardText = null;

      if (ignoredText === text) {
        return;
      }

      insertClipboardHistory.run(text);

      if (mainWindow) {
        mainWindow.webContents.send(CLIPBOARD_UPDATE_CHANNEL);
      }
    }
  });

  return watcher;
}

export function handleClipboardAction(
  _event: IpcMainInvokeEvent,
  action: ClipboardAction,
  historyId?: number,
) {
  if (action === ClipboardAction.GET_HISTORIES) {
    const clipboardHistory = queryClipboardHistory.all() as ClipboardHistory[];
  }
}
