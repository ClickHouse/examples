import { attachDatabasePool } from "@vercel/functions";
import { getIntegrationToken } from "@vercel/integrations";
import { Pool, type PoolConfig } from "pg";

// On globalThis so `next dev` hot reloads reuse the pool instead of opening another.
const cache = globalThis as typeof globalThis & { postgresPool?: Pool };

export function readConfig(
  env: Record<string, string | undefined> = process.env,
  getToken: typeof getIntegrationToken = getIntegrationToken,
): PoolConfig | null {
  const { PGHOST, PGPORT, PGDATABASE, PGUSER_ADMIN } = env;
  if (!PGHOST || !PGPORT || !PGDATABASE || !PGUSER_ADMIN) return null;
  return {
    host: PGHOST,
    port: Number(PGPORT),
    database: PGDATABASE,
    user: PGUSER_ADMIN,
    // Tokens are short-lived: the pool asks for a fresh one for every new connection.
    password: () => getToken("clickhouse-postgres", { role: "chpg_jwt_admin" }),
    // Encrypted, but the service's private CA is not verified (same as sslmode=require).
    ssl: { rejectUnauthorized: false },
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
