import type { DatabaseSync, StatementSync } from "node:sqlite";

export type ClipboardRow = {
  id: number;
  content: string;
  created_at: string;
};

export type InsertResult = {
  inserted: boolean;
  id?: number;
};

export type QueryOptions = {
  /** Omit to return every matching row. */
  limit?: number;
  offset?: number;
  /** Substring match. SQLite LIKE is case-insensitive for ASCII only. */
  search?: string;
};

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS clipboard_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`;

function assertPositiveInteger(name: string, value: number): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${name} must be a positive integer, got ${value}`);
  }
}

function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/**
 * Persistence for clipboard history. Has no Electron or native dependencies,
 * so it can run against an in-memory database in tests.
 */
export class ClipboardRepository {
  private readonly db: DatabaseSync;
  private readonly insertStmt: StatementSync;
  private readonly latestStmt: StatementSync;
  private readonly pruneStmt: StatementSync;
  private readonly deleteStmt: StatementSync;
  private readonly getContentStmt: StatementSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(SCHEMA);

    this.insertStmt = db.prepare("INSERT INTO clipboard_history (content) VALUES (?)");
    this.latestStmt = db.prepare("SELECT content FROM clipboard_history ORDER BY id DESC LIMIT 1");
    this.pruneStmt = db.prepare(
      "DELETE FROM clipboard_history WHERE id NOT IN (SELECT id FROM clipboard_history ORDER BY id DESC LIMIT ?)",
    );
    this.deleteStmt = db.prepare("DELETE FROM clipboard_history WHERE id = ?");
    this.getContentStmt = db.prepare("SELECT content FROM clipboard_history WHERE id = ?");
  }

  /**
   * Stores `content` unless it is empty or identical to the newest entry,
   * then trims history to the `keep` newest rows. Both steps share a transaction.
   */
  insert(content: string, keep: number): InsertResult {
    assertPositiveInteger("keep", keep);

    if (content === "") {
      return { inserted: false };
    }

    this.db.exec("BEGIN IMMEDIATE");

    try {
      const latest = this.latestStmt.get() as { content: string } | undefined;

      if (latest?.content === content) {
        this.db.exec("COMMIT");
        return { inserted: false };
      }

      const { lastInsertRowid } = this.insertStmt.run(content);
      this.prune(keep);
      this.db.exec("COMMIT");

      return { inserted: true, id: Number(lastInsertRowid) };
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  /** Newest first. */
  query({ limit, offset = 0, search }: QueryOptions = {}): ClipboardRow[] {
    if (limit !== undefined) {
      assertPositiveInteger("limit", limit);
    }

    if (!Number.isInteger(offset) || offset < 0) {
      throw new RangeError(`offset must be a non-negative integer, got ${offset}`);
    }

    const params: (string | number)[] = [];
    let where = "";

    if (search) {
      where = "WHERE content LIKE ? ESCAPE '\\'";
      params.push(`%${escapeLike(search)}%`);
    }

    params.push(limit ?? -1, offset);

    const sql = `SELECT id, content, created_at FROM clipboard_history ${where} ORDER BY id DESC LIMIT ? OFFSET ?`;

    return this.db.prepare(sql).all(...params) as ClipboardRow[];
  }

  getContent(id: number): string | undefined {
    const row = this.getContentStmt.get(id) as { content: string } | undefined;

    return row?.content;
  }

  delete(id: number): boolean {
    return Number(this.deleteStmt.run(id).changes) > 0;
  }

  /** Removes everything except the `keep` newest rows. Returns the number of rows removed. */
  prune(keep: number): number {
    assertPositiveInteger("keep", keep);

    return Number(this.pruneStmt.run(keep).changes);
  }
}
