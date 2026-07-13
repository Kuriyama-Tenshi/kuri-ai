import Database from "better-sqlite3";
import path from "path";

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
    if (db) return db;

    db = new Database(
        path.join(process.cwd(), "tenshi.db")
    );

    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    return db;
}