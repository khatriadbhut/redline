import "server-only";
import { getConnectionString } from "@netlify/database";
import { Pool, type QueryResultRow } from "pg";

let pool: Pool | undefined;

function connect(): Pool {
  // DATABASE_URL lets the app run against any Postgres. On Netlify the platform supplies its own.
  const connectionString = process.env.DATABASE_URL ?? getConnectionString();
  return new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5_000, statement_timeout: 5_000 });
}

export async function query<T extends QueryResultRow>(text: string, values: unknown[] = []): Promise<T[]> {
  pool ??= connect();
  const result = await pool.query<T>(text, values);
  return result.rows;
}
