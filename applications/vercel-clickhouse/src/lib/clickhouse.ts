import {
  createClient,
  type ClickHouseClient,
  type ClickHouseClientConfigOptions,
} from "@clickhouse/client";
import { getIntegrationToken } from "@vercel/integrations";

let client: ClickHouseClient | undefined;

export function readConfig(
  env: Record<string, string | undefined> = process.env,
): ClickHouseClientConfigOptions | null {
  const { CLICKHOUSE_HOST } = env;
  if (!CLICKHOUSE_HOST) return null;
  return {
    url: CLICKHOUSE_HOST,
    // An idle ClickHouse Cloud service takes a while to wake up.
    request_timeout: 60_000,
    // Reads on any Cloud replica see the visit this request just inserted.
    clickhouse_settings: { select_sequential_consistency: "1" },
  };
}

// Tokens are short-lived: every request gets one (the library caches it until shortly before it expires).
export async function readAuth(
  getToken: typeof getIntegrationToken = getIntegrationToken,
): Promise<{ access_token: string }> {
  return { access_token: await getToken("clickhouse", { role: "readwrite" }) };
}

export function getClient(): ClickHouseClient | null {
  const config = readConfig();
  if (!config) return null;
  client ??= createClient(config);
  return client;
}
