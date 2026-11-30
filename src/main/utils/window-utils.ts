import { WindowAction } from "@/types/window-action";
import { BrowserWindow, dialog, IpcMainEvent } from "electron";

export function handleWindowAction(event: IpcMainEvent, action: WindowAction) {
  const window = BrowserWindow.fromWebContents(event.sender);

  if (!window) {
    dialog.showErrorBox("Error", "Window not found");
    return;
  }

  if (action === WindowAction.MAXIMIZW) {
    window.maximize();
    return;
  }

  if (action === WindowAction.MINIMIZE) {
    window.minimize();
    return;
  }

  window.close();
}

export function handleChangeWindowTitle(event: IpcMainEvent, title: string) {
  const window = BrowserWindow.fromWebContents(event.sender);

  if (!window) {
    dialog.showErrorBox("Error", "Window not found");
    return;
  }

  window?.setTitle(title);
}
