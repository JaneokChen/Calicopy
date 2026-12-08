import { describe, expect, it } from "vitest";

import { MAX_INPUT_CHARS, runAction } from "./run-action";
import type { ChatConfig } from "./client";

const config: ChatConfig = { baseUrl: "https://example.test/v1", apiKey: "k", model: "m" };

function okStream(text: string) {
  const payload = `data: ${JSON.stringify({ choices: [{ delta: { content: text } }] })}\n\ndata: [DONE]\n\n`;

  return async () => new Response(payload, { status: 200 });
}

describe("runAction", () => {
  it("returns the output and streams deltas", async () => {
    const deltas: string[] = [];

    const result = await runAction({
      config,
      kind: "translate",
      text: "你好",
      targetLang: "en",
      signal: new AbortController().signal,
      onDelta: (text) => deltas.push(text),
      fetchImpl: okStream("Hello"),
    });

    expect(result).toEqual({ ok: true, output: "Hello", truncated: false });
    expect(deltas).toEqual(["Hello"]);
  });

  it("reports unavailable when no config is present", async () => {
    const result = await runAction({
      config: null,
      kind: "polish",
      text: "hi",
      signal: new AbortController().signal,
      onDelta: () => {},
    });

    expect(result.ok).toBe(false);
  });

  it("truncates input longer than the limit and marks the result", async () => {
    let sent = "";

    const fetchImpl = async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body)).messages[1].content;
      return new Response("data: [DONE]\n\n", { status: 200 });
    };

    const result = await runAction({
      config,
      kind: "summarize",
      text: "x".repeat(MAX_INPUT_CHARS + 50),
      signal: new AbortController().signal,
      onDelta: () => {},
      fetchImpl,
    });

    expect(result).toEqual({ ok: true, output: "", truncated: true });
    expect(sent).toContain("x".repeat(MAX_INPUT_CHARS));
    expect(sent).not.toContain("x".repeat(MAX_INPUT_CHARS + 1));
  });

  it("does not split a surrogate pair when truncating", async () => {
    const text = "😀".repeat(MAX_INPUT_CHARS + 1);
    let sent = "";

    const fetchImpl = async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body)).messages[1].content;
      return new Response("data: [DONE]\n\n", { status: 200 });
    };

    await runAction({
      config,
      kind: "polish",
      text,
      signal: new AbortController().signal,
      onDelta: () => {},
      fetchImpl,
    });

    expect(sent).not.toContain("�");
  });

  it("returns an error when the endpoint fails", async () => {
    const result = await runAction({
      config,
      kind: "polish",
      text: "hi",
      signal: new AbortController().signal,
      onDelta: () => {},
      fetchImpl: async () => new Response("", { status: 500 }),
    });

    expect(result).toEqual({ ok: false, error: "HTTP 500" });
  });

  it("reports aborted when the user cancels", async () => {
    const controller = new AbortController();

    const fetchImpl = async () => {
      controller.abort();
      throw new DOMException("aborted", "AbortError");
    };

    const result = await runAction({
      config,
      kind: "polish",
      text: "hi",
      signal: controller.signal,
      onDelta: () => {},
      fetchImpl,
    });

    expect(result).toEqual({ ok: false, error: "aborted" });
  });

  it("reports a timeout when the request runs too long", async () => {
    const fetchImpl = (_url: string, init: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener("abort", () =>
          reject(new DOMException("aborted", "AbortError")),
        );
      });

    const result = await runAction({
      config,
      kind: "polish",
      text: "hi",
      signal: new AbortController().signal,
      onDelta: () => {},
      fetchImpl,
      timeoutMs: 10,
    });

    expect(result).toEqual({ ok: false, error: "The request timed out." });
  });
});
