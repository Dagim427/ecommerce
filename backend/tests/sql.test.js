import { test } from "node:test";
import assert from "node:assert/strict";

import { escapeLike } from "../utils/sql.js";

test("plain text is not changed", () => {
  assert.equal(escapeLike("earbuds"), "earbuds");
});

test("LIKE wildcards are escaped", () => {
  assert.equal(escapeLike("100%"), "100\\%");
  assert.equal(escapeLike("a_b"), "a\\_b");
});

test("the escape character itself is escaped first", () => {
  assert.equal(escapeLike("a\\b"), "a\\\\b");
  assert.equal(escapeLike("\\%"), "\\\\\\%");
});
