import assert from "node:assert/strict";
import test from "node:test";
import { readConfig } from "../../src/lib/clickhouse";

const env = {
  CLICKHOUSE_HOST: "https://abc.us-east-1.aws.clickhouse.cloud:8443",
  CLICKHOUSE_USER: "default",
  CLICKHOUSE_PASSWORD: "secret",
};

test("all variables set returns the client config", () => {
  assert.deepEqual(readConfig(env), {
    url: env.CLICKHOUSE_HOST,
    username: "default",
    password: "secret",
    request_timeout: 60_000,
    clickhouse_settings: { select_sequential_consistency: "1" },
  });
});

for (const name of [
  "CLICKHOUSE_HOST",
  "CLICKHOUSE_USER",
  "CLICKHOUSE_PASSWORD",
] as const) {
  test(`missing ${name} returns null`, () => {
    assert.equal(readConfig({ ...env, [name]: undefined }), null);
  });

  test(`empty ${name} returns null`, () => {
    assert.equal(readConfig({ ...env, [name]: "" }), null);
  });
}
