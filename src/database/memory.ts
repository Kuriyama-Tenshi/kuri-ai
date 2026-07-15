import { getDatabase } from "./db.js";

export type MemoryItem = {
  type: string;
  value: string;
  time: number;
};

// addMemory/getMemories/clearMemories are now backed by the SQLite `memories`
// table (see migrations.ts) instead of an in-memory Map, so data survives
// restarts/redeploys.

export function addMemory(userId: string, type: string, value: string) {
  const db = getDatabase();
  db.prepare(
    `INSERT INTO memories (user_id, category, memory) VALUES (?, ?, ?)`
  ).run(userId, type, value);
}

export function getMemories(userId: string): MemoryItem[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      `SELECT category, memory, timestamp FROM memories WHERE user_id = ? ORDER BY timestamp ASC`
    )
    .all(userId) as { category: string; memory: string; timestamp: string }[];

  return rows.map(row => ({
    type: row.category,
    value: row.memory,
    time: new Date(row.timestamp).getTime(),
  }));
}

export function clearMemories(userId: string) {
  const db = getDatabase();
  db.prepare(`DELETE FROM memories WHERE user_id = ?`).run(userId);
}

// --- context tracking (migrated from the old ai/conversationMemory.ts) ---
// Left in-memory per your call — not currently wired into messageHandler.ts,
// so there's nothing depending on it persisting yet.

type ContextEntry = {
  text: string;
  time: number;
};

const contextMap = new Map<string, ContextEntry[]>();

export function addContext(userId: string, text: string) {
  const list = contextMap.get(userId) ?? [];
  list.push({ text, time: Date.now() });
  contextMap.set(userId, list.slice(-20));
}

export function getContext(userId: string) {
  return contextMap.get(userId)?.map(entry => entry.text) ?? [];
}

export function clearContext(userId: string) {
  contextMap.delete(userId);
}
