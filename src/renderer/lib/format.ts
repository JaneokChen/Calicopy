const SQLITE_UTC_PATTERN = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;

/**
 * SQLite CURRENT_TIMESTAMP is UTC with no zone marker. JS would read that as
 * local time, so add the marker for those values. ISO strings pass through.
 */
export function parseTimestamp(value: string): Date {
  if (SQLITE_UTC_PATTERN.test(value)) {
    return new Date(`${value.replace(" ", "T")}Z`);
  }

  return new Date(value);
}

/** Time only for today, "Mon D · time" otherwise. Returns "" for invalid input. */
export function formatTime(value: string, now: Date = new Date()): string {
  const date = parseTimestamp(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const time = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (date.toDateString() === now.toDateString()) {
    return time;
  }

  return `${date.toLocaleDateString([], { month: "short", day: "numeric" })} · ${time}`;
}
