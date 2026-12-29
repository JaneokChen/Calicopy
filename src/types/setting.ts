export enum SettingAction {
  GET_SETTING = "getSetting",
  SET_SETTING = "setSetting",
}

export type Setting = {
  isMonitorStop: boolean;
  theme: "dark" | "light" | "system";
  maxHistory: number;
};

export type SettingKey = keyof Setting;

export type SettingValue = Setting[SettingKey];
