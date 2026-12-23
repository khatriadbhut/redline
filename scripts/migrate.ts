/** Applies new migrations to the Postgres in DATABASE_URL. Netlify runs the same files itself on deploy. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Client } from "pg";

const DIR = join(import.meta.dirname, "../netlify/database/migrations");

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL first.");
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    await client.query("CREATE TABLE IF NOT EXISTS local_migrations (name text PRIMARY KEY)");
    for (const name of readdirSync(DIR).filter((f) => f.endsWith(".sql")).sort()) {
      const { rowCount } = await client.query("SELECT 1 FROM local_migrations WHERE name = $1", [name]);
      if (rowCount) continue;
      await client.query("BEGIN");
      await client.query(readFileSync(join(DIR, name), "utf8"));
      await client.query("INSERT INTO local_migrations VALUES ($1)", [name]);
      await client.query("COMMIT");
      console.log(`applied ${name}`);
    }
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
