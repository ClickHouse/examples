import type { Pool } from "pg";

type LatestView = { time: string; user_agent: string };

let schemaReady: Promise<void> | undefined;

// Concurrent CREATE TABLE IF NOT EXISTS can still fail with a unique violation
// on pg_type (23505) or pg_class (42P07); the table exists by then.
const raceCodes = new Set(["23505", "42P07"]);

function ensureSchema(pool: Pool): Promise<void> {
  schemaReady ??= pool
    .query(`CREATE TABLE IF NOT EXISTS page_views (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ts timestamptz NOT NULL DEFAULT now(),
    user_agent text NOT NULL
  )`)
    .then(
      () => undefined,
      (err: { code?: string }) => {
        if (err.code && raceCodes.has(err.code)) return;
        schemaReady = undefined;
        throw err;
      },
    );
  return schemaReady;
}

export async function recordVisit(
  pool: Pool,
  userAgent: string,
): Promise<void> {
  await ensureSchema(pool);
  await pool.query("INSERT INTO page_views (user_agent) VALUES ($1)", [
    userAgent,
  ]);
}

export async function readStats(pool: Pool) {
  const [total, latest] = await Promise.all([
    pool.query<{ total: number }>(
      "SELECT count(*)::int AS total FROM page_views",
    ),
    pool.query<LatestView>(
      `SELECT to_char(ts AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS time,
              user_agent
       FROM page_views ORDER BY id DESC LIMIT 5`,
    ),
  ]);

  return { total: total.rows[0].total, latest: latest.rows };
}
