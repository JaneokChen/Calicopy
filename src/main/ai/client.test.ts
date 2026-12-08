import { describe, expect, it } from "vitest";

import { readSseData, streamChatCompletion } from "./client";

function streamFromChunks(chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();

  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

function sseResponse(chunks: string[], status = 200) {
  return new Response(streamFromChunks(chunks), {
    status,
    headers: { "Content-Type": "text/event-stream" },
  });
}

const config = { baseUrl: "https://example.test/v1/", apiKey: "k", model: "m" };

describe("readSseData", () => {
  it("joins a line that is split across chunks", async () => {
    const body = streamFromChunks(['data: {"a"', ":1}\n\ndata: [DONE]\n"]);
    const values: string[] = [];

    for await (const value of readSseData(body)) {
      values.push(value);
    }

    expect(values).toEqual(['{"a":1}', "[DONE]"]);
  });

  it("yields a final line that has no trailing newline", async () => {
    const body = streamFromChunks(["data: last"]);
    const values: string[] = [];

    for await (const value of readSseData(body)) {
      values.push(value);
    }

    expect(values).toEqual(["last"]);
  });
});

describe("streamChatCompletion", () => {
  it("collects deltas in order and resolves with the full text", async () => {
    const deltas: string[] = [];
    const fetchImpl = async () =>
      sseResponse([
        'data: {"choices":[{"delta":{"content":"Hel"}}]}\n\n',
        'data: {"choices":[{"delta":{"content":"lo"}}]}\n\n',
        "data: [DONE]\n\n",
      ]);

    const output = await streamChatCompletion({
      config,
      messages: [{ role: "user", content: "hi" }],
      signal: new AbortController().signal,
      onDelta: (text) => deltas.push(text),
      fetchImpl,
    });

    expect(output).toBe("Hello");
    expect(deltas).toEqual(["Hel", "lo"]);
  });

  it("posts to the chat completions URL with streaming enabled", async () => {
    let url = "";
    let body: { stream?: boolean; model?: string } = {};

    const fetchImpl = async (input: string, init: RequestInit) => {
      url = input;
      body = JSON.parse(String(init.body));
      return sseResponse(["data: [DONE]\n\n"]);
    };

    await streamChatCompletion({
      config,
      messages: [{ role: "user", content: "hi" }],
      signal: new AbortController().signal,
      onDelta: () => {},
      fetchImpl,
    });

    expect(url).toBe("https://example.test/v1/chat/completions");
    expect(body.stream).toBe(true);
    expect(body.model).toBe("m");
  });

  it("sends an x-opencode-session header", async () => {
    let headers: Record<string, string> = {};

    const fetchImpl = async (_input: string, init: RequestInit) => {
      headers = init.headers as Record<string, string>;
      return sseResponse(["data: [DONE]\n\n"]);
    };

    await streamChatCompletion({
      config,
      messages: [],
      signal: new AbortController().signal,
      onDelta: () => {},
      fetchImpl,
    });

    expect(headers["x-opencode-session"]).toMatch(/^[0-9a-f-]{36}$/);
  });

  it("skips malformed JSON lines", async () => {
    const deltas: string[] = [];
    const fetchImpl = async () =>
      sseResponse([
        "data: not-json\n\n",
        'data: {"choices":[{"delta":{"content":"ok"}}]}\n\n',
        "data: [DONE]\n\n",
      ]);

    const output = await streamChatCompletion({
      config,
      messages: [],
      signal: new AbortController().signal,
      onDelta: (text) => deltas.push(text),
      fetchImpl,
    });

    expect(output).toBe("ok");
  });

  it("throws on a non-2xx response", async () => {
    const fetchImpl = async () => new Response("nope", { status: 401 });

    await expect(
      streamChatCompletion({
        config,
        messages: [],
        signal: new AbortController().signal,
        onDelta: () => {},
        fetchImpl,
      }),
    ).rejects.toThrow("HTTP 401");
  });
});
