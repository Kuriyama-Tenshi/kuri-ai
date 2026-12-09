import { getDatabase } from "./db.js";

// Cap per server so the database can't grow forever. Oldest pairs are dropped first.
const MAX_PAIRS_PER_GUILD = 5000;

export type LearnedPair = {
  prompt: string;
  response: string;
};

export function isOptedOut(userId: string): boolean {
  const row = getDatabase().prepare(`SELECT 1 FROM learning_optout WHERE user_id = ?`).get(userId);
  return !!row;
}

// Opting out stops future learning AND deletes everything involving that person.
export function optOut(userId: string) {
  const db = getDatabase();
  db.prepare(`INSERT OR IGNORE INTO learning_optout (user_id) VALUES (?)`).run(userId);
  forgetUser(userId);
}

export function optIn(userId: string) {
  getDatabase().prepare(`DELETE FROM learning_optout WHERE user_id = ?`).run(userId);
}

// Deletes every pair where this person wrote either the prompt or the response.
export function forgetUser(userId: string) {
  getDatabase()
    .prepare(`DELETE FROM learned_pairs WHERE prompt_author_id = ? OR response_author_id = ?`)
    .run(userId, userId);
}

export function clearGuild(guildId: string) {
  getDatabase().prepare(`DELETE FROM learned_pairs WHERE guild_id = ?`).run(guildId);
}

export function addPair(
  guildId: string,
  prompt: string,
  response: string,
  promptAuthorId: string,
  responseAuthorId: string,
  source: "reply" | "adjacent"
) {
  const db = getDatabase();

  const exists = db
    .prepare(`SELECT 1 FROM learned_pairs WHERE guild_id = ? AND prompt = ? AND response = ?`)
    .get(guildId, prompt, response);
  if (exists) return;

  db.prepare(
    `INSERT INTO learned_pairs (guild_id, prompt, response, prompt_author_id, response_author_id, source)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(guildId, prompt, response, promptAuthorId, responseAuthorId, source);

  db.prepare(
    `DELETE FROM learned_pairs
     WHERE guild_id = ?
       AND id NOT IN (SELECT id FROM learned_pairs WHERE guild_id = ? ORDER BY id DESC LIMIT ?)`
  ).run(guildId, guildId, MAX_PAIRS_PER_GUILD);
}

export function getRecentPairs(guildId: string, limit = 2000): LearnedPair[] {
  return getDatabase()
    .prepare(`SELECT prompt, response FROM learned_pairs WHERE guild_id = ? ORDER BY id DESC LIMIT ?`)
    .all(guildId, limit) as LearnedPair[];
}