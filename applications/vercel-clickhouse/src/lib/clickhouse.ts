import { createClient, type ClickHouseClient } from "@clickhouse/client";
import type { ClickHouseConfig } from "./config";

let client: ClickHouseClient | undefined;

export function getClient(config: ClickHouseConfig): ClickHouseClient {
  client ??= createClient({
    url: config.url,
    username: config.username,
    password: config.password,
    request_timeout: 10_000,
  });
  return client;
}
