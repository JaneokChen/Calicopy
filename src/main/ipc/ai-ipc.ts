import { IpcMainInvokeEvent, ipcMain } from "electron";

import { AI_CHANNEL, AI_EVENT_CHANNEL } from "@/types/channels";
import { AiAction, type AiEvent, type AiStatus } from "@/types/ai";
import { AI_MODEL, getAiConfig } from "../ai/config";
import { runAction } from "../ai/run-action";
import { parseRunRequest } from "../ai/validate";

const runs = new Map<string, AbortController>();

function sendEvent(event: IpcMainInvokeEvent, payload: AiEvent) {
  if (!event.sender.isDestroyed()) {
    event.sender.send(AI_EVENT_CHANNEL, payload);
  }
}

function handleAiAction(event: IpcMainInvokeEvent, action: AiAction, payload?: unknown) {
  if (action === AiAction.STATUS) {
    const status: AiStatus = {
      available: getAiConfig() !== null,
      model: AI_MODEL,
    };
    return status;
  }

  if (action === AiAction.CANCEL) {
    const runId = typeof payload === "string" ? payload : undefined;

    if (runId) {
      runs.get(runId)?.abort();
    }
    return;
  }

  if (action === AiAction.RUN) {
    const request = parseRunRequest(payload);

    if (!request) {
      return { ok: false, error: "Invalid request." };
    }

    // One task at a time, to keep API usage predictable.
    if (runs.size > 0) {
      return { ok: false, error: "Another AI task is already running." };
    }

    const controller = new AbortController();
    runs.set(request.runId, controller);

    void (async () => {
      try {
        const result = await runAction({
          config: getAiConfig(),
          kind: request.kind,
          text: request.text,
          targetLang: request.targetLang,
          signal: controller.signal,
          onDelta: (text) => sendEvent(event, { runId: request.runId, type: "delta", text }),
        });

        if (result.ok) {
          sendEvent(event, {
            runId: request.runId,
            type: "done",
            truncated: result.truncated,
          });
        } else if (result.error !== "aborted") {
          sendEvent(event, {
            runId: request.runId,
            type: "error",
            error: result.error,
          });
        }
      } finally {
        runs.delete(request.runId);
      }
    })();

    return { ok: true };
  }

  return { ok: false, error: "Unknown action." };
}

export function aiIpcInit() {
  ipcMain.handle(AI_CHANNEL, handleAiAction);
}
