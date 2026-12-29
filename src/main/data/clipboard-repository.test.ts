import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";

import { ClipboardRepository } from "./clipboard-repository";

const KEEP = 500;

let repo: ClipboardRepository;

function contents(rows: { content: string }[]) {
  return rows.map((row) => row.content);
}

beforeEach(() => {
  repo = new ClipboardRepository(new DatabaseSync(":memory:"));
});

describe("insert", () => {
  it("adds a row and returns its id", () => {
    expect(repo.insert("a", KEEP)).toEqual({ inserted: true, id: 1 });
    expect(contents(repo.query({}))).toEqual(["a"]);
  });

  it("skips content identical to the newest row", () => {
    repo.insert("a", KEEP);

    expect(repo.insert("a", KEEP)).toEqual({ inserted: false });
    expect(repo.query({})).toHaveLength(1);
  });

  it("inserts content that matches an older row but not the newest", () => {
    repo.insert("a", KEEP);
    repo.insert("b", KEEP);

    expect(repo.insert("a", KEEP).inserted).toBe(true);
    expect(contents(repo.query({}))).toEqual(["a", "b", "a"]);
  });

  it("ignores empty content", () => {
    expect(repo.insert("", KEEP)).toEqual({ inserted: false });
    expect(repo.query({})).toHaveLength(0);
  });

  it("compares exactly, without trimming whitespace", () => {
    repo.insert("a", KEEP);

    expect(repo.insert("a ", KEEP).inserted).toBe(true);
  });
});

describe("query", () => {
  it("returns rows newest first, and all rows when limit is omitted", () => {
    for (let i = 1; i <= 25; i++) {
      repo.insert(`r${i}`, KEEP);
    }

    const rows = repo.query({});

    expect(rows).toHaveLength(25);
    expect(rows[0].content).toBe("r25");
    expect(rows[24].content).toBe("r1");
  });

  it("pages with limit and offset without overlap", () => {
    for (let i = 1; i <= 5; i++) {
      repo.insert(`r${i}`, KEEP);
    }

    const pages = [
      contents(repo.query({ limit: 2, offset: 0 })),
      contents(repo.query({ limit: 2, offset: 2 })),
      contents(repo.query({ limit: 2, offset: 4 })),
    ];

    expect(pages).toEqual([["r5", "r4"], ["r3", "r2"], ["r1"]]);
  });

  it("returns an empty array when offset is past the end", () => {
    repo.insert("a", KEEP);

    expect(repo.query({ limit: 10, offset: 10 })).toEqual([]);
  });

  it("filters by substring", () => {
    for (const text of ["apple pie", "banana", "pineapple"]) {
      repo.insert(text, KEEP);
    }

    expect(contents(repo.query({ search: "apple" }))).toEqual(["pineapple", "apple pie"]);
  });

  it("treats % and _ in the search term literally", () => {
    for (const text of ["100% done", "100 done", "a_b", "axb"]) {
      repo.insert(text, KEEP);
    }

    expect(contents(repo.query({ search: "%" }))).toEqual(["100% done"]);
    expect(contents(repo.query({ search: "_" }))).toEqual(["a_b"]);
  });

  it("matches Chinese text", () => {
    repo.insert("你好世界", KEEP);
    repo.insert("hello", KEEP);

    expect(contents(repo.query({ search: "世界" }))).toEqual(["你好世界"]);
  });

  it("returns nothing when no row matches", () => {
    repo.insert("hello", KEEP);

    expect(repo.query({ search: "zzz" })).toEqual([]);
  });

  it("rejects a limit that is not a positive integer", () => {
    for (const limit of [0, -1, 1.5]) {
      expect(() => repo.query({ limit })).toThrow(RangeError);
    }
  });
});

describe("delete", () => {
  it("removes an existing row and returns true", () => {
    const { id } = repo.insert("a", KEEP) as { id: number };

    expect(repo.delete(id)).toBe(true);
    expect(repo.query({})).toEqual([]);
  });

  it("returns false for an unknown id", () => {
    repo.insert("a", KEEP);

    expect(repo.delete(999)).toBe(false);
    expect(repo.query({})).toHaveLength(1);
  });

  it("returns content for an existing id and undefined otherwise", () => {
    const { id } = repo.insert("hello", KEEP) as { id: number };

    expect(repo.getContent(id)).toBe("hello");
    expect(repo.getContent(999)).toBeUndefined();
  });
});

describe("prune / retention cap", () => {
  it("keeps only the newest N rows", () => {
    for (let i = 1; i <= 10; i++) {
      repo.insert(`r${i}`, KEEP);
    }

    expect(repo.prune(3)).toBe(7);
    expect(contents(repo.query({}))).toEqual(["r10", "r9", "r8"]);
  });

  it("deletes nothing when the row count is within the cap", () => {
    for (const text of ["a", "b", "c"]) {
      repo.insert(text, KEEP);
    }

    expect(repo.prune(5)).toBe(0);
    expect(repo.query({})).toHaveLength(3);
  });

  it("enforces the cap on insert and keeps the newest rows", () => {
    for (const text of ["a", "b", "c", "d", "e"]) {
      repo.insert(text, 3);
    }

    expect(contents(repo.query({}))).toEqual(["e", "d", "c"]);
  });

  it("rejects a keep value that is not a positive integer", () => {
    for (const keep of [0, -1, 2.5, Number.NaN]) {
      expect(() => repo.insert("x", keep)).toThrow(RangeError);
      expect(() => repo.prune(keep)).toThrow(RangeError);
    }
  });
});
