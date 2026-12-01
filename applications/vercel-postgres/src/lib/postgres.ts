import { attachDatabasePool } from "@vercel/functions";
import { Pool, type PoolConfig } from "pg";

// On globalThis so `next dev` hot reloads reuse the pool instead of opening another.
const cache = globalThis as typeof globalThis & { postgresPool?: Pool };

export function readConfig(
  env: Record<string, string | undefined> = process.env,
): PoolConfig | null {
  const { DATABASE_URL } = env;
  if (!DATABASE_URL) return null;
  let url: URL;
  try {
    url = new URL(DATABASE_URL);
  } catch {
    // The native error carries the full URL, including the password.
    throw new Error("DATABASE_URL is not a valid URL");
  }
  // libpq sslmode semantics for the integration's sslmode=require.
  url.searchParams.set("uselibpqcompat", "true");
  return {
    connectionString: url.toString(),
    // Fail into the error boundary instead of hanging while a new service starts.
    connectionTimeoutMillis: 30_000,
  };
}

export function getPool(): Pool | null {
  const config = readConfig();
  if (!config) return null;
  let pool = cache.postgresPool;
  if (!pool) {
    pool = new Pool(config);
    cache.postgresPool = pool;
    // An idle client error would otherwise be an uncaught exception.
    pool.on("error", (err) => console.error("Postgres pool error:", err.message));
    attachDatabasePool(pool);
  }
  return pool;
}
