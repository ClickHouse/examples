import type { ClickHouseClient } from "@clickhouse/client";
import { readAuth } from "@/lib/clickhouse";

type MinuteCount = { minute: string; views: number };
type LatestView = { time: string; user_agent: string };
type Auth = Awaited<ReturnType<typeof readAuth>>;

let schemaReady: Promise<void> | undefined;

function ensureSchema(client: ClickHouseClient, auth: Auth): Promise<void> {
  schemaReady ??= client
    .command({
      query: `CREATE TABLE IF NOT EXISTS page_views (
        ts DateTime64(3, 'UTC') DEFAULT now64(3),
        user_agent String
      ) ENGINE = MergeTree ORDER BY ts`,
      // Respond only once the table exists, so the insert can't race it.
      clickhouse_settings: { wait_end_of_query: 1 },
      auth,
    })
    .then(
      () => undefined,
      (err: unknown) => {
        schemaReady = undefined;
        throw err;
      },
    );
  return schemaReady;
}

export async function recordVisit(
  client: ClickHouseClient,
  userAgent: string,
): Promise<void> {
  const auth = await readAuth();
  await ensureSchema(client, auth);
  await client.insert({
    table: "page_views",
    values: [{ user_agent: userAgent }],
    format: "JSONEachRow",
    auth,
  });
}

export async function readStats(client: ClickHouseClient) {
  const auth = await readAuth();
  const [total, perMinute, latest] = await Promise.all([
    client
      .query({
        query: "SELECT toUInt32(count()) AS total FROM page_views",
        format: "JSONEachRow",
        auth,
      })
      .then((r) => r.json<{ total: number }>()),
    client
      .query({
        query: `SELECT formatDateTime(toStartOfMinute(ts), '%H:%i') AS minute,
                       toUInt32(count()) AS views
                FROM page_views
                WHERE ts >= toStartOfMinute(now()) - INTERVAL 9 MINUTE
                GROUP BY toStartOfMinute(ts)
                ORDER BY toStartOfMinute(ts)`,
        format: "JSONEachRow",
        auth,
      })
      .then((r) => r.json<MinuteCount>()),
    client
      .query({
        query: `SELECT formatDateTime(ts, '%Y-%m-%d %H:%i:%S') AS time, user_agent
                FROM page_views ORDER BY ts DESC LIMIT 5`,
        format: "JSONEachRow",
        auth,
      })
      .then((r) => r.json<LatestView>()),
  ]);

  return { total: total[0].total, perMinute, latest };
}
