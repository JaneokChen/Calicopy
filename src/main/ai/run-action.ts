import type { AiTargetLang, AiTaskKind } from "@/types/ai";
import { streamChatCompletion, type ChatConfig, type FetchLike } from "./client";
import { buildMessages } from "./prompts";

export const MAX_INPUT_CHARS = 500;
export const RUN_TIMEOUT_MS = 60_000;

export type RunActionResult =
  | { ok: true; output: string; truncated: boolean }
  | { ok: false; error: string };

export async function runAction({
  config,
  kind,
  text,
  targetLang,
  signal,
  onDelta,
  fetchImpl,
  timeoutMs = RUN_TIMEOUT_MS,
}: {
  config: ChatConfig | null;
  kind: AiTaskKind;
  text: string;
  targetLang?: AiTargetLang;
  signal: AbortSignal;
  onDelta: (text: string) => void;
  fetchImpl?: FetchLike;
  timeoutMs?: number;
}): Promise<RunActionResult> {
  if (!config || !config.apiKey || !config.baseUrl) {
    return { ok: false, error: "AI is not available in this build." };
  }

  const chars = Array.from(text);
  const truncated = chars.length > MAX_INPUT_CHARS;
  const input = truncated ? chars.slice(0, MAX_INPUT_CHARS).join("") : text;

  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = AbortSignal.any([signal, timeout]);

  try {
    const output = await streamChatCompletion({
      config,
      messages: buildMessages(kind, input, targetLang),
      signal: combined,
      onDelta,
      fetchImpl,
    });

    return { ok: true, output, truncated };
  } catch (error) {
    if (signal.aborted) {
      return { ok: false, error: "aborted" };
    }

    if (timeout.aborted) {
      return { ok: false, error: "The request timed out." };
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return { ok: false, error: message };
  }
}
