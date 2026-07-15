import Database from "better-sqlite3";
import { runMigrations } from "./migrations.js";

const db = new Database("tenshi-memory.db");
runMigrations(db);

export function getDatabase(): Database.Database {
  return db;
}
