import { Pool, type PoolConfig } from "pg";

let pool: Pool | undefined;

export function readConfig(
  env: Record<string, string | undefined> = process.env,
): PoolConfig | null {
  const { DATABASE_URL } = env;
  if (!DATABASE_URL) return null;
  const url = new URL(DATABASE_URL);
  // libpq sslmode semantics for the integration's sslmode=require.
  url.searchParams.set("uselibpqcompat", "true");
  return {
    connectionString: url.toString(),
    // An idle Postgres service takes a while to wake up.
    connectionTimeoutMillis: 30_000,
  };
}

export function getPool(): Pool | null {
  const config = readConfig();
  if (!config) return null;
  pool ??= new Pool(config);
  return pool;
}
