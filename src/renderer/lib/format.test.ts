import { describe, expect, it } from "vitest";

import { formatTime, parseTimestamp } from "./format";

const TIME_OPTIONS = { hour: "2-digit", minute: "2-digit" } as const;
const DATE_OPTIONS = { month: "short", day: "numeric" } as const;

/** Formats an instant the way SQLite CURRENT_TIMESTAMP stores it: UTC, no zone marker. */
function sqliteUtc(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

describe("formatTime", () => {
  it("returns an empty string for an invalid timestamp", () => {
    expect(formatTime("not a date")).toBe("");
  });

  it("shows only the time when the entry is from today", () => {
    const at = new Date(2026, 11, 28, 9, 30);
    const now = new Date(2026, 11, 28, 18, 0);

    expect(formatTime(sqliteUtc(at), now)).toBe(at.toLocaleTimeString([], TIME_OPTIONS));
  });

  it("shows the date and time when the entry is from an earlier day", () => {
    const at = new Date(2026, 11, 27, 23, 50);
    const now = new Date(2026, 11, 28, 0, 10);

    const expected = `${at.toLocaleDateString([], DATE_OPTIONS)} · ${at.toLocaleTimeString([], TIME_OPTIONS)}`;

    expect(formatTime(sqliteUtc(at), now)).toBe(expected);
  });
});

describe("parseTimestamp", () => {
  it("reads SQLite timestamps as UTC, not local time", () => {
    expect(parseTimestamp("2026-12-28 02:00:00").getTime()).toBe(Date.UTC(2026, 11, 28, 2, 0, 0));
  });

  it("leaves ISO strings with a zone marker unchanged", () => {
    expect(parseTimestamp("2026-12-28T02:00:00Z").getTime()).toBe(Date.UTC(2026, 11, 28, 2, 0, 0));
  });
});
