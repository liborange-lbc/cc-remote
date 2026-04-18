import Database from "better-sqlite3";
import { getDatabasePath } from "./connection.js";
import { existsSync, mkdirSync } from "fs";
import { dirname } from "path";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("DbInit");

const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS agents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  soul TEXT NOT NULL DEFAULT '',
  skills TEXT NOT NULL DEFAULT '[]',
  model TEXT NOT NULL DEFAULT 'claude-sonnet-4-6',
  system_prompt TEXT NOT NULL DEFAULT '',
  feishu_app_id TEXT NOT NULL,
  feishu_app_secret TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS scheduled_tasks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cron_expression TEXT NOT NULL,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  target_chat_id TEXT NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  open_id TEXT,
  chat_id TEXT,
  message_id TEXT,
  cost_usd_micro INTEGER,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_agent_session ON messages(agent_id, session_id);
CREATE INDEX IF NOT EXISTS idx_messages_agent_created ON messages(agent_id, created_at);

CREATE TABLE IF NOT EXISTS task_executions (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES scheduled_tasks(id) ON DELETE CASCADE,
  agent_id TEXT NOT NULL REFERENCES agents(id),
  status TEXT NOT NULL DEFAULT 'pending',
  prompt TEXT NOT NULL,
  response TEXT,
  error_msg TEXT,
  cost_usd_micro INTEGER,
  started_at TEXT NOT NULL,
  finished_at TEXT
);
`;

export function initDatabase(): void {
  const dbPath = getDatabasePath();
  const dir = dirname(dbPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(CREATE_TABLES_SQL);
  db.close();

  log.info(`Database initialized: ${dbPath}`);
}
