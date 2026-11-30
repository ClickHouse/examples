import assert from "node:assert/strict";
import test from "node:test";
import { readConfig } from "../src/lib/config";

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
  });
});

for (const name of Object.keys(env) as (keyof typeof env)[]) {
  test(`missing ${name} returns null`, () => {
    assert.equal(readConfig({ ...env, [name]: undefined }), null);
  });

  test(`empty ${name} returns null`, () => {
    assert.equal(readConfig({ ...env, [name]: "" }), null);
  });
}
