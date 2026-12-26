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

// Same as nameKey() in src/lib/utils.ts: the site name in a form for comparing.
const GREEK = { α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o", ά: "a", έ: "e", ή: "i", ί: "i", ό: "o", ύ: "y", ώ: "o", ϊ: "i", ΐ: "i", ϋ: "y", ΰ: "y" };
const nameKey = (s) =>
  s.toLowerCase().split("").map((c) => GREEK[c] ?? c).join("").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 200);

/** Sites made before names had to be unique: the oldest keeps the name; later duplicates stay without a key. */
async function fillNameKeys(pool) {
  const { rows } = await pool.query(`select id, name from sites where name_key is null order by created_at`);
  for (const r of rows) {
    const key = nameKey(r.name);
    if (key) await pool.query(`update sites set name_key = $1 where id = $2 and not exists (select 1 from sites where name_key = $1)`, [key, r.id]);
  }
}

// Same strict certificate check as the app (see src/lib/db/index.ts), without pg's sslmode warning.
const pool = new pg.Pool({ connectionString: url.replace(/([?&]sslmode=)(require|prefer|verify-ca)(?=&|$)/, "$1verify-full"), max: 1 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  await fillNameKeys(pool);
  console.log("migrate: database is up to date");
} catch (error) {
  console.error("migrate: failed", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
