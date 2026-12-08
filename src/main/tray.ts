import { nativeImage } from "electron/common";
import { Menu, Tray } from "electron/main";

import { getAssetPath } from "./utils/asset-utils";
import { IS_MAC } from "./consts";
import { createMainWindow } from "./windows/main-window";
import { createSettingWindow } from "./windows/setting-window";
import { registerMainWindow } from "./utils/clipboard-handlers";

const gearIcon = IS_MAC
  ? nativeImage.createMenuSymbol("gear")
  : nativeImage.createFromPath(getAssetPath("gear.png"));

const infoIcon = IS_MAC
  ? nativeImage.createMenuSymbol("info")
  : nativeImage.createFromPath(getAssetPath("info.png"));

const contextMenu = Menu.buildFromTemplate([
  {
    role: "quit",
  },
  {
    label: "about",
    icon: infoIcon,
    click: () => {
      const settingWindow = createSettingWindow("about");
      if (!settingWindow.isVisible()) {
        settingWindow.show();
      }
    },
  },
  {
    label: "setting",
    icon: gearIcon,
    click: () => {
      const settingWindow = createSettingWindow("general");
      if (!settingWindow.isVisible()) {
        settingWindow.show();
      }
    },
  },
]);

export function initTray() {
  // macOS menu bar wants a monochrome template image; other platforms use the
  // colored icon because template images render poorly on dark taskbars.
  const trayLogo = nativeImage.createFromPath(
    getAssetPath(IS_MAC ? "icons/trayTemplate.png" : "icons/favicon-32x32.png"),
  );

  if (process.platform === "darwin") {
    trayLogo.setTemplateImage(true);
  }

  const tray = new Tray(trayLogo);

  tray.on("right-click", () => {
    tray.popUpContextMenu(contextMenu);
  });

  tray.on("click", () => {
    const mainWindow = createMainWindow();

    registerMainWindow(mainWindow);

    if (!mainWindow.isVisible()) {
      mainWindow.show();
    }
  });
}
