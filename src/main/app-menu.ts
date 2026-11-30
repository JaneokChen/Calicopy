import {
  Menu,
  MenuItem,
  MenuItemConstructorOptions,
  nativeImage,
  shell,
} from "electron";
import { IS_MAC } from "./consts";
import { getAssetPath } from "./utils/asset-utils";

const alwaysOnTopMenuItem: MenuItemConstructorOptions = {
  label: "Always on top",
  type: "checkbox",
  click: (menuItem, window) => {
    window?.setAlwaysOnTop(menuItem.checked);
  },
  icon: IS_MAC
    ? nativeImage.createMenuSymbol("pin")
    : nativeImage.createFromPath(getAssetPath("pin.png")),
};

const menuTemplate: MenuItemConstructorOptions[] = [
  {
    role: "help",
    submenu: [
      {
        label: "Documentation",
        click: () => {
          shell.openExternal(
            "https://www.electronjs.org/zh/docs/latest/tutorial/process-model",
          );
        },
      },
    ],
  },
];

export function initAppMenu() {
  const appMenu =
    Menu.getApplicationMenu()?.items.map((item: MenuItem) => {
      if (item.role?.toLowerCase() === "windowmenu") {
        return new MenuItem({
          role: "windowMenu",
          submenu: Menu.buildFromTemplate([
            alwaysOnTopMenuItem,
            ...(item.submenu?.items ?? []),
          ]),
        });
      }

      return item;
    }) ?? [];

  const menu = Menu.buildFromTemplate([...appMenu, ...menuTemplate]);

  Menu.setApplicationMenu(menu);
}
