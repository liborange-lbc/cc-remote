import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { getDb, closeDb } from "./connection.js";
import { createLogger } from "../bridge/utils.js";

const log = createLogger("Migrate");

async function main() {
  log.info("Running migrations...");
  const db = getDb();
  migrate(db, { migrationsFolder: "../../migrations" });
  log.info("Migrations complete");
  await closeDb();
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
