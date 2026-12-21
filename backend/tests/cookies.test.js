import { test } from "node:test";
import assert from "node:assert/strict";

import { getCookie } from "../utils/cookies.js";

const req = (cookie) => ({ headers: cookie === undefined ? {} : { cookie } });

test("returns null when there is no cookie header", () => {
  assert.equal(getCookie(req(), "token"), null);
});

test("finds one cookie among several", () => {
  assert.equal(getCookie(req("a=1; token=abc.def.ghi; b=2"), "token"), "abc.def.ghi");
});

test("does not match a cookie with a similar name", () => {
  assert.equal(getCookie(req("mytoken=x; token_old=y"), "token"), null);
});

test("keeps equals signs inside the value", () => {
  assert.equal(getCookie(req("token=a=b=c"), "token"), "a=b=c");
});

test("returns null for a broken encoded value", () => {
  assert.equal(getCookie(req("token=%E0%A4%A"), "token"), null);
});
