import assert from "node:assert/strict";
import test from "node:test";
import { readConfig } from "../../src/lib/db";

const DATABASE_URL =
  "postgres://user:secret@abc.postgres.clickhouse.cloud:5432/postgres?sslmode=require&channel_binding=require";

test("DATABASE_URL set returns the pool config with libpq-compatible ssl", () => {
  const config = readConfig({ DATABASE_URL });
  assert.ok(config?.connectionString);
  const url = new URL(config.connectionString);
  assert.equal(url.searchParams.get("uselibpqcompat"), "true");
  assert.equal(url.searchParams.get("sslmode"), "require");
  assert.equal(url.searchParams.get("channel_binding"), "require");
  assert.equal(url.username, "user");
  assert.equal(url.password, "secret");
  assert.equal(config.connectionTimeoutMillis, 30_000);
});

test("missing DATABASE_URL returns null", () => {
  assert.equal(readConfig({}), null);
});

test("empty DATABASE_URL returns null", () => {
  assert.equal(readConfig({ DATABASE_URL: "" }), null);
});
