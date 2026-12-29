import { BrowserWindow, IpcMainInvokeEvent, app, clipboard, systemPreferences } from "electron";
import { DatabaseSync } from "node:sqlite";

import { ClipboardAction } from "@/types/clipboard";
import { ClipboardWatcherJs, startWatch, getText } from "@crosscopy/clipboard";
import { CLIPBOARD_UPDATE_CHANNEL } from "@/types/channels";
import { IS_MAC } from "../consts";
import { ClipboardRepository } from "../data/clipboard-repository";
import { getMaxHistory } from "./setting-handlers";

import robot from "robotjs";

export interface Paster {
  pressPasteShortcut(): void;
}

const defaultPaster: Paster = {
  pressPasteShortcut() {
    robot.keyTap("v", IS_MAC ? "command" : "control");
  },
};

const userDataDir = app.getPath("userData");
const repository = new ClipboardRepository(new DatabaseSync(`${userDataDir}/clipboard_history.db`));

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

export function startMonitor() {
  if (watcher) {
    return watcher;
  }

  // Applies a lowered maxHistory to rows already stored.
  repository.prune(getMaxHistory());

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

      const { inserted } = repository.insert(text, getMaxHistory());

      if (inserted) {
        mainWindow?.webContents.send(CLIPBOARD_UPDATE_CHANNEL);
      }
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
    return repository.query({});
  }

  if (action === ClipboardAction.STOP_MONITOR) {
    watcher?.stop();
    watcher = null;
  }

  if (action === ClipboardAction.DELETE_HISTORY && historyId) {
    return repository.delete(historyId);
  }

  if (action === ClipboardAction.START_MONITOR) {
    startMonitor();
  }

  if (action === ClipboardAction.PASTE_HISTORY && historyId !== undefined) {
    return pasteHistory(historyId);
  }
}

async function pasteHistory(id: number, paster: Paster = defaultPaster) {
  if (IS_MAC && !systemPreferences.isTrustedAccessibilityClient(true)) {
    return false;
  }

  const content = repository.getContent(id);

  if (content === undefined) {
    return false;
  }

  ignoredClipboardText = content;

  try {
    await clipboard.writeText(content);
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
  paster.pressPasteShortcut();

  return true;
}
