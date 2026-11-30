export enum ClipboardAction {
  GET_HISTORIES = "getHistories",
  STOP_MONITOR = "stopMonitor",
  START_MONITOR = "startMonitor",
  QUERY_HISTORY = "queryHistory",
  PASTE_HISTORY = "pasteHistory",
  DELETE_HISTORY = "deleteHistory",
}

export type ClipboardHistory = {
  id: number;
  content: string;
  created_at: string;
};
