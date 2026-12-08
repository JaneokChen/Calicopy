import type { ChatConfig } from "./client";

// Injected at build time by vite.main.config.mts from the environment.
// Never hardcode the key here: anything shipped in the app can be extracted.
declare const __OPENCODE_GO_API_KEY__: string;
declare const __OPENCODE_GO_BASE_URL__: string;

export const AI_MODEL = "claude-haiku-5-5";

export function getAiConfig(): ChatConfig | null {
  const apiKey = __OPENCODE_GO_API_KEY__;
  const baseUrl = __OPENCODE_GO_BASE_URL__;

  if (!apiKey || !baseUrl) {
    return null;
  }

  return { apiKey, baseUrl, model: AI_MODEL };
}
