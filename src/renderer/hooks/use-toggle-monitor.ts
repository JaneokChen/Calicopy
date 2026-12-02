import { useEffect, useState } from "react";

import { ClipboardAction } from "@/types/clipboard";
import { SettingAction } from "@/types/setting";

export function useToggleMonitor() {
  const { settingAction, clipboardAction } = window.electronAPI;
  const [isStopMonitor, setIsStopMonitor] = useState(true);

  useEffect(() => {
    loadConfig();
  }, []);

  async function loadConfig() {
    const isStopMonitorConfig = await settingAction(SettingAction.GET_SETTING, "isMonitorStop");

    if (typeof isStopMonitorConfig === "boolean") {
      setIsStopMonitor(isStopMonitorConfig);
    }
  }

  async function handleChange(checked: boolean) {
    setIsStopMonitor(checked);

    await settingAction(SettingAction.SET_SETTING, "isMonitorStop", checked);

    await clipboardAction(checked ? ClipboardAction.STOP_MONITOR : ClipboardAction.START_MONITOR);
  }

  return {
    isStopMonitor,
    handleChange,
  };
}
