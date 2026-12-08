import { describe, expect, it } from "vitest";

import { parseRunRequest } from "./validate";

const valid = { runId: "r1", kind: "translate", text: "hello", targetLang: "en" };

describe("parseRunRequest", () => {
  it("accepts a valid payload", () => {
    expect(parseRunRequest(valid)).toEqual({
      runId: "r1",
      kind: "translate",
      text: "hello",
      targetLang: "en",
    });
  });

  it("accepts a payload without targetLang", () => {
    expect(parseRunRequest({ runId: "r1", kind: "summarize", text: "x" })).not.toBeNull();
  });

  it.each([
    ["non-object", "hello"],
    ["null", null],
    ["unknown kind", { ...valid, kind: "delete" }],
    ["empty text", { ...valid, text: "   " }],
    ["non-string text", { ...valid, text: 42 }],
    ["unknown target language", { ...valid, targetLang: "fr" }],
    ["missing runId", { ...valid, runId: undefined }],
    ["overlong runId", { ...valid, runId: "x".repeat(65) }],
  ])("rejects %s", (_label, payload) => {
    expect(parseRunRequest(payload)).toBeNull();
  });
});
