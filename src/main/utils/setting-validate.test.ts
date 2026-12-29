import { describe, expect, it } from "vitest";

import { validateSetting } from "./setting-validate";

describe("validateSetting", () => {
  it("accepts maxHistory at the range bounds and in between", () => {
    for (const value of [10, 500, 10000]) {
      expect(validateSetting("maxHistory", value)).toEqual({ ok: true, value });
    }
  });

  it("rejects maxHistory that is out of range, fractional or not a number", () => {
    for (const value of [9, 10001, 12.5, Number.NaN, Number.POSITIVE_INFINITY, "100", null]) {
      expect(validateSetting("maxHistory", value).ok).toBe(false);
    }
  });

  it("accepts the three theme values and rejects anything else", () => {
    for (const value of ["dark", "light", "system"]) {
      expect(validateSetting("theme", value).ok).toBe(true);
    }
    expect(validateSetting("theme", "auto").ok).toBe(false);
    expect(validateSetting("theme", 1).ok).toBe(false);
  });

  it("requires isMonitorStop to be a boolean", () => {
    expect(validateSetting("isMonitorStop", true)).toEqual({ ok: true, value: true });
    expect(validateSetting("isMonitorStop", "true").ok).toBe(false);
    expect(validateSetting("isMonitorStop", 0).ok).toBe(false);
  });

  it("rejects unknown keys, including prototype names", () => {
    expect(validateSetting("unknown", true).ok).toBe(false);
    expect(validateSetting("__proto__", true).ok).toBe(false);
    expect(validateSetting(undefined, true).ok).toBe(false);
  });
});
