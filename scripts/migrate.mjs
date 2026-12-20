// Applies database migrations (drizzle/ folder) before every build, so a fresh
// database gets its tables automatically. Skipped when DATABASE_URL isn't set.
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

if (!process.env.DATABASE_URL) {
  console.log("migrate: DATABASE_URL not set, skipping");
  process.exit(0);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  console.log("migrate: database is up to date");
} finally {
  await pool.end();
}
