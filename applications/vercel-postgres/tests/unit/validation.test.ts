import assert from "node:assert/strict";
import test from "node:test";
import { parseId, parseTitle } from "../../src/lib/validation";

test("parseTitle trims the title", () => {
  assert.equal(parseTitle("  Buy milk  "), "Buy milk");
});

test("parseTitle rejects empty, blank and non-string values", () => {
  assert.equal(parseTitle(""), null);
  assert.equal(parseTitle("   \n"), null);
  assert.equal(parseTitle(null), null);
  assert.equal(parseTitle(new File([], "a.txt")), null);
});

test("parseTitle accepts 200 characters and rejects 201", () => {
  assert.equal(parseTitle("a".repeat(200)), "a".repeat(200));
  assert.equal(parseTitle("a".repeat(201)), null);
});

test("parseId accepts positive integers only", () => {
  assert.equal(parseId("42"), "42");
  for (const value of ["", "0", "-1", "1.5", "1e3", "12abc", "1".repeat(19)]) {
    assert.equal(parseId(value), null);
  }
  assert.equal(parseId(null), null);
});
