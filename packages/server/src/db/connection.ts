import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { existsSync, mkdirSync } from "fs";
import * as schema from "./schema.js";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("Database");

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;
let sqliteInstance: Database.Database | null = null;

export function getDatabasePath(): string {
  if (process.env.DATABASE_PATH) {
    return process.env.DATABASE_PATH;
  }
  // Default: data/ccremote.db at monorepo root
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const monorepoRoot = resolve(__dirname, "../../../..");
  return resolve(monorepoRoot, "data", "ccremote.db");
}

export function getDb() {
  if (!dbInstance) {
    const dbPath = getDatabasePath();
    const dir = dirname(dbPath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    const sqlite = new Database(dbPath);
    sqlite.pragma("journal_mode = WAL");
    sqlite.pragma("foreign_keys = ON");
    sqliteInstance = sqlite;

    dbInstance = drizzle({ client: sqlite, schema });
    log.info(`SQLite database opened: ${dbPath}`);
  }
  return dbInstance;
}

export async function closeDb(): Promise<void> {
  if (sqliteInstance) {
    sqliteInstance.close();
    sqliteInstance = null;
    dbInstance = null;
    log.info("SQLite database closed");
  }
}
