import assert from "node:assert/strict";
import test from "node:test";
import { readConfig } from "../../src/lib/postgres";

const env = {
  PGHOST: "abc.postgres.clickhouse.cloud",
  PGPORT: "5432",
  PGDATABASE: "postgres",
  PGUSER_READONLY: "chpg_jwt_readonly",
  PGUSER_ADMIN: "chpg_jwt_admin",
};

test("variables set returns the pool config without a stored password", async () => {
  const calls: unknown[][] = [];
  const config = readConfig(env, async (...args) => {
    calls.push(args);
    return "token";
  });
  assert.ok(config);
  assert.equal(config.host, env.PGHOST);
  assert.equal(config.port, 5432);
  assert.equal(config.database, "postgres");
  assert.equal(config.user, env.PGUSER_ADMIN);
  assert.deepEqual(config.ssl, { rejectUnauthorized: false });
  assert.equal(config.connectionTimeoutMillis, 30_000);

  assert.equal(typeof config.password, "function");
  assert.deepEqual(calls, []);
  assert.equal(await (config.password as () => Promise<string>)(), "token");
  assert.deepEqual(calls, [["clickhouse-postgres", { role: "chpg_jwt_admin" }]]);
});

test("each connection gets a new token", async () => {
  let n = 0;
  const config = readConfig(env, async () => `token-${++n}`);
  const password = config?.password as () => Promise<string>;
  assert.equal(await password(), "token-1");
  assert.equal(await password(), "token-2");
});

for (const name of ["PGHOST", "PGPORT", "PGDATABASE", "PGUSER_ADMIN"] as const) {
  test(`missing ${name} returns null`, () => {
    assert.equal(readConfig({ ...env, [name]: undefined }), null);
  });

  test(`empty ${name} returns null`, () => {
    assert.equal(readConfig({ ...env, [name]: "" }), null);
  });
}
