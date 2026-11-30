import type { Pool } from "pg";

type LatestView = { time: string; user_agent: string };

export async function recordVisit(
  pool: Pool,
  userAgent: string,
): Promise<void> {
  await pool.query(`CREATE TABLE IF NOT EXISTS page_views (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    ts timestamptz NOT NULL DEFAULT now(),
    user_agent text NOT NULL
  )`);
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
