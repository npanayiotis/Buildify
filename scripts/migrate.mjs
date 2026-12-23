// Applies database migrations (drizzle/ folder) before every build, so a fresh
// database gets its tables automatically. Skipped when no database is configured.
// Uses the direct (unpooled) connection when available, as recommended for migrations.
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url =
  process.env.DATABASE_URL_UNPOOLED ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL;

if (!url) {
  console.log("migrate: no DATABASE_URL, skipping");
  process.exit(0);
}

// Same strict certificate check as the app (see src/lib/db/index.ts), without pg's sslmode warning.
const pool = new pg.Pool({ connectionString: url.replace(/([?&]sslmode=)(require|prefer|verify-ca)(?=&|$)/, "$1verify-full"), max: 1 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  console.log("migrate: database is up to date");
} catch (error) {
  console.error("migrate: failed", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
