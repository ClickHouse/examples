import {
  createClient,
  type ClickHouseClient,
  type ClickHouseClientConfigOptions,
} from "@clickhouse/client";

let client: ClickHouseClient | undefined;

export function readConfig(
  env: Record<string, string | undefined> = process.env,
): ClickHouseClientConfigOptions | null {
  const { CLICKHOUSE_HOST, CLICKHOUSE_USER, CLICKHOUSE_PASSWORD } = env;
  if (!CLICKHOUSE_HOST || !CLICKHOUSE_USER || !CLICKHOUSE_PASSWORD) return null;
  return {
    url: CLICKHOUSE_HOST,
    username: CLICKHOUSE_USER,
    password: CLICKHOUSE_PASSWORD,
    // An idle ClickHouse Cloud service takes a while to wake up.
    request_timeout: 60_000,
    // Reads on any Cloud replica see the visit this request just inserted.
    clickhouse_settings: { select_sequential_consistency: "1" },
  };
}

export function getClient(): ClickHouseClient | null {
  const config = readConfig();
  if (!config) return null;
  client ??= createClient(config);
  return client;
}
