import { randomUUID } from "node:crypto";

import type { ChatMessage } from "./prompts";

export type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

export type ChatConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
};

/**
 * Reads an SSE body and yields the payload of each `data:` line.
 * Handles chunks that split a line in the middle.
 */
export async function* readSseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      let newline = buffer.indexOf("\n");

      while (newline !== -1) {
        const line = buffer.slice(0, newline).trimEnd();
        buffer = buffer.slice(newline + 1);

        if (line.startsWith("data:")) {
          yield line.slice("data:".length).trim();
        }

        newline = buffer.indexOf("\n");
      }
    }

    buffer += decoder.decode();

    const rest = buffer.trim();

    if (rest.startsWith("data:")) {
      yield rest.slice("data:".length).trim();
    }
  } finally {
    reader.releaseLock();
  }
}

/**
 * Streams a chat completion from an OpenAI-compatible endpoint.
 * Calls onDelta for every text fragment and resolves with the full text.
 */
export async function streamChatCompletion({
  config,
  messages,
  signal,
  onDelta,
  fetchImpl = fetch,
}: {
  config: ChatConfig;
  messages: ChatMessage[];
  signal: AbortSignal;
  onDelta: (text: string) => void;
  fetchImpl?: FetchLike;
}): Promise<string> {
  const url = `${config.baseUrl.replace(/\/+$/, "")}/chat/completions`;

  const response = await fetchImpl(url, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
      // OpenCode routes Go-plan requests by session; without it the request is rejected (400).
      "x-opencode-session": randomUUID(),
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  if (!response.body) {
    throw new Error("Empty response body");
  }

  let output = "";

  for await (const data of readSseData(response.body)) {
    if (data === "[DONE]") {
      break;
    }

    let parsed: { choices?: { delta?: { content?: string } }[] };

    try {
      parsed = JSON.parse(data);
    } catch {
      continue;
    }

    const delta = parsed.choices?.[0]?.delta?.content;

    if (typeof delta === "string" && delta.length > 0) {
      output += delta;
      onDelta(delta);
    }
  }

  return output;
}
