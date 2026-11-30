import type { ClickHouseClient } from "@clickhouse/client";

export type MinuteCount = { minute: string; views: number };
export type LatestView = { ts: string; path: string; user_agent: string };
export type Stats = {
  total: number;
  perMinute: MinuteCount[];
  latest: LatestView[];
};

export async function recordVisit(
  client: ClickHouseClient,
  visit: { path: string; userAgent: string },
): Promise<Stats> {
  await client.command({
    query: `CREATE TABLE IF NOT EXISTS page_views (
      ts DateTime64(3) DEFAULT now64(3),
      path String,
      user_agent String
    ) ENGINE = MergeTree ORDER BY ts`,
  });
  await client.insert({
    table: "page_views",
    values: [{ path: visit.path, user_agent: visit.userAgent }],
    format: "JSONEachRow",
  });

  const [total, perMinute, latest] = await Promise.all([
    client
      .query({
        query: "SELECT count() AS total FROM page_views",
        format: "JSONEachRow",
      })
      .then((r) => r.json<{ total: string }>()),
    client
      .query({
        query: `SELECT formatDateTime(toStartOfMinute(ts), '%H:%i') AS minute,
                       toUInt32(count()) AS views
                FROM page_views
                WHERE ts >= now() - INTERVAL {minutes:UInt32} MINUTE
                GROUP BY toStartOfMinute(ts)
                ORDER BY toStartOfMinute(ts)`,
        query_params: { minutes: 10 },
        format: "JSONEachRow",
      })
      .then((r) => r.json<MinuteCount>()),
    client
      .query({
        query: `SELECT formatDateTime(ts, '%Y-%m-%d %H:%i:%S') AS ts, path, user_agent
                FROM page_views ORDER BY ts DESC LIMIT {limit:UInt32}`,
        query_params: { limit: 5 },
        format: "JSONEachRow",
      })
      .then((r) => r.json<LatestView>()),
  ]);

  return { total: Number(total[0]?.total ?? 0), perMinute, latest };
}
