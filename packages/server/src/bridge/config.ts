import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { existsSync } from "fs";
import dotenv from "dotenv";
import type { ClaudeClientConfig } from "./claude-client.js";

// Find .env: try cwd first, then monorepo root (../../..)
const __dirname = dirname(fileURLToPath(import.meta.url));
const monorepoRoot = resolve(__dirname, "../../../..");
const envPath = existsSync(resolve(process.cwd(), ".env"))
  ? resolve(process.cwd(), ".env")
  : resolve(monorepoRoot, ".env");
dotenv.config({ path: envPath });

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optionalEnv(key: string): string | undefined {
  return process.env[key] || undefined;
}

export interface Config {
  readonly feishu: {
    readonly appId: string;
    readonly appSecret: string;
  };
  readonly claude: ClaudeClientConfig;
  readonly api: {
    readonly port: number;
  };
  readonly database: {
    readonly path: string;
  };
}

export function loadConfig(): Config {
  return {
    feishu: {
      appId: optionalEnv("FEISHU_APP_ID") ?? "",
      appSecret: optionalEnv("FEISHU_APP_SECRET") ?? "",
    },
    claude: {
      workingDir: process.env.CLAUDE_WORKING_DIR || process.cwd(),
      maxTurns: parseInt(process.env.CLAUDE_MAX_TURNS || "10", 10),
      allowedTools: ["Read", "Edit", "Write", "Glob", "Grep", "Bash"],
      sessionTimeoutMs: parseInt(
        process.env.CLAUDE_SESSION_TIMEOUT_MS || "1800000",
        10,
      ),
    },
    api: {
      port: parseInt(process.env.API_PORT || "3000", 10),
    },
    database: {
      path: process.env.DATABASE_PATH || "",
    },
  };
}
