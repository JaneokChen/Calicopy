export enum AiAction {
  STATUS = "status",
  RUN = "run",
  CANCEL = "cancel",
}

export type AiTaskKind = "translate" | "polish" | "summarize";

export const AI_TARGET_LANGS = ["auto", "zh-CN", "en", "ja", "ko"] as const;

export type AiTargetLang = (typeof AI_TARGET_LANGS)[number];

export type AiStatus = {
  available: boolean;
  model: string;
};

// Renderer generates runId and subscribes to events before sending RUN,
// so no delta can arrive before the listener exists.
export type AiRunRequest = {
  runId: string;
  kind: AiTaskKind;
  text: string;
  targetLang?: AiTargetLang;
};

export type AiRunResponse = { ok: true } | { ok: false; error: string };

export type AiEvent =
  | { runId: string; type: "delta"; text: string }
  | { runId: string; type: "done"; truncated: boolean }
  | { runId: string; type: "error"; error: string };
