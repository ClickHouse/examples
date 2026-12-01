import assert from "node:assert/strict";
import test from "node:test";
import { readConfig } from "../../src/lib/postgres";

const DATABASE_URL =
  "postgres://user:secret@abc.postgres.clickhouse.cloud:5432/postgres?sslmode=require&channel_binding=require";

test("DATABASE_URL set returns the pool config with libpq-compatible ssl", () => {
  assert.deepEqual(readConfig({ DATABASE_URL }), {
    connectionString: `${DATABASE_URL}&uselibpqcompat=true`,
    connectionTimeoutMillis: 30_000,
  });
});

test("missing DATABASE_URL returns null", () => {
  assert.equal(readConfig({}), null);
});

test("empty DATABASE_URL returns null", () => {
  assert.equal(readConfig({ DATABASE_URL: "" }), null);
});

test("invalid DATABASE_URL throws without leaking the password", () => {
  assert.throws(
    () => readConfig({ DATABASE_URL: "postgres://user:secret@" }),
    (err: Error) => {
      assert.equal(err.message, "DATABASE_URL is not a valid URL");
      assert.ok(!err.message.includes("secret"));
      return true;
    },
  );
});
