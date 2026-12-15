import assert from "node:assert/strict";
import test from "node:test";
import { readAuth, readConfig } from "../../src/lib/clickhouse";

const env = {
  CLICKHOUSE_HOST: "https://abc.us-east-1.aws.clickhouse.cloud:8443",
};

test("host set returns the client config without credentials", () => {
  assert.deepEqual(readConfig(env), {
    url: env.CLICKHOUSE_HOST,
    request_timeout: 60_000,
    clickhouse_settings: { select_sequential_consistency: "1" },
  });
});

test("long-lived credentials in the environment are ignored", () => {
  assert.deepEqual(
    readConfig({ ...env, CLICKHOUSE_USER: "default", CLICKHOUSE_PASSWORD: "x" }),
    readConfig(env),
  );
});

test("missing CLICKHOUSE_HOST returns null", () => {
  assert.equal(readConfig({}), null);
});

test("empty CLICKHOUSE_HOST returns null", () => {
  assert.equal(readConfig({ CLICKHOUSE_HOST: "" }), null);
});

test("readAuth asks for a readwrite token of the clickhouse alias", async () => {
  const calls: unknown[][] = [];
  const auth = await readAuth(async (...args) => {
    calls.push(args);
    return "token";
  });
  assert.deepEqual(auth, { access_token: "token" });
  assert.deepEqual(calls, [["clickhouse", { role: "readwrite" }]]);
});
