import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Connection string. On Vercel with the Neon integration, DATABASE_URL is the pooled
 * connection (PgBouncer), which is what serverless functions should use.
 */
export const databaseUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

const globalForDb = globalThis as unknown as { pool?: Pool };

const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: databaseUrl,
    max: 5,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });

globalForDb.pool = pool;
// Lets Vercel close idle connections before a function instance is suspended.
if (process.env.VERCEL) attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
export { pool };
export * from "./schema";
