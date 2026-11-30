import {
  BrowserWindow,
  IpcMainInvokeEvent,
  app,
  clipboard,
  systemPreferences,
} from "electron";
import { DatabaseSync } from "node:sqlite";

import { ClipboardAction, ClipboardHistory } from "@/types/clipboard";
import { ClipboardWatcherJs, startWatch, getText } from "@crosscopy/clipboard";
import { CLIPBOARD_UPDATE_CHANNEL } from "@/types/channels";
import { IS_MAC } from "../consts";

import robot from "robotjs";

const userDataDir = app.getPath("userData");
const database = new DatabaseSync(`${userDataDir}/clipboard_history.db`);

let mainWindow: BrowserWindow | null = null;
let watcher: ClipboardWatcherJs | null = null;
let ignoredClipboardText: string | null = null;

export function registerMainWindow(window: BrowserWindow) {
  if (mainWindow === window) {
    return;
  }

  mainWindow = window;

  window.on("closed", () => {
    mainWindow = null;
  });
}

database.exec(`
  CREATE TABLE IF NOT EXISTS clipboard_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

// TODO
const insertClipboardHistory = database.prepare(
  "INSERT INTO clipboard_history (content) VALUES (?)",
);

const queryClipboardHistory = database.prepare(
  "SELECT * FROM clipboard_history ORDER BY id DESC",
);

const queryLatestClipboardHistory = database.prepare(
  "SELECT content FROM clipboard_history ORDER BY id DESC LIMIT 1",
);

const queryClipboardHistoryById = database.prepare(
  "SELECT content FROM clipboard_history WHERE id = ?",
);

const deleteClipboardHistory = database.prepare(
  "DELETE FROM clipboard_history WHERE id = ?",
);

export function startMonitor() {
  if (watcher) {
    return watcher;
  }

  watcher = startWatch(async () => {
    try {
      const text = await getText();

      if (!text) {
        return;
      }

      if (ignoredClipboardText !== null) {
        const ignoredText = ignoredClipboardText;
        ignoredClipboardText = null;

        if (ignoredText === text) {
          return;
        }
      }

      const latest = queryLatestClipboardHistory.get() as
        | { content: string }
        | undefined;

      if (latest?.content === text) {
        return;
      }

      insertClipboardHistory.run(text);

      mainWindow?.webContents.send(CLIPBOARD_UPDATE_CHANNEL);
    } catch (error) {
      console.error("clipboard watcher failed:", error);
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
    return clipboardHistory;
  }

  if (action === ClipboardAction.STOP_MONITOR) {
    watcher?.stop();
    watcher = null;
  }

  if (action === ClipboardAction.DELETE_HISTORY && historyId) {
    const result = deleteClipboardHistory.run(historyId);
    return result.changes > 0;
  }

  if (action === ClipboardAction.START_MONITOR) {
    startMonitor();
  }

  if (action === ClipboardAction.PASTE_HISTORY && historyId !== undefined) {
    return pasteHistory(historyId);
  }
}

async function pasteHistory(id: number) {
  if (IS_MAC && !systemPreferences.isTrustedAccessibilityClient(true)) {
    return false;
  }

  const clipboardHistory = queryClipboardHistoryById.get(id) as
    | {
        content: string;
      }
    | undefined;

  if (!clipboardHistory) {
    return false;
  }

  ignoredClipboardText = clipboardHistory.content;

  try {
    await clipboard.writeText(clipboardHistory.content);
  } catch (error) {
    console.log(error);
    ignoredClipboardText = null;
  }

  if (IS_MAC) {
    app.hide();
  } else {
    mainWindow?.minimize();
  }

  await new Promise((resolve) => setTimeout(resolve, 300));
  robot.keyTap("v", IS_MAC ? "command" : "control");

  return true;
}
