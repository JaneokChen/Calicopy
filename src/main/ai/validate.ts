import { AI_TARGET_LANGS, type AiRunRequest, type AiTargetLang, type AiTaskKind } from "@/types/ai";

const TASK_KINDS: readonly AiTaskKind[] = ["translate", "polish", "summarize"];
const MAX_RUN_ID_LENGTH = 64;

/**
 * Validates an untrusted RUN payload from the renderer.
 * Returns null when the payload is invalid.
 */
export function parseRunRequest(payload: unknown): AiRunRequest | null {
  if (typeof payload !== "object" || payload === null) {
    return null;
  }

  const { runId, kind, text, targetLang } = payload as Record<string, unknown>;

  if (typeof runId !== "string" || runId.length === 0 || runId.length > MAX_RUN_ID_LENGTH) {
    return null;
  }

  if (typeof kind !== "string" || !TASK_KINDS.includes(kind as AiTaskKind)) {
    return null;
  }

  if (typeof text !== "string" || text.trim().length === 0) {
    return null;
  }

  if (targetLang !== undefined) {
    if (typeof targetLang !== "string" || !AI_TARGET_LANGS.includes(targetLang as AiTargetLang)) {
      return null;
    }
  }

  return {
    runId,
    kind: kind as AiTaskKind,
    text,
    targetLang: targetLang as AiTargetLang | undefined,
  };
}
