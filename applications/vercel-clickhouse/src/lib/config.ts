export type ClickHouseConfig = {
  url: string;
  username: string;
  password: string;
};

export function readConfig(
  env: Record<string, string | undefined> = process.env,
): ClickHouseConfig | null {
  const { CLICKHOUSE_HOST, CLICKHOUSE_USER, CLICKHOUSE_PASSWORD } = env;
  if (!CLICKHOUSE_HOST || !CLICKHOUSE_USER || !CLICKHOUSE_PASSWORD) return null;
  return {
    url: CLICKHOUSE_HOST,
    username: CLICKHOUSE_USER,
    password: CLICKHOUSE_PASSWORD,
  };
}
