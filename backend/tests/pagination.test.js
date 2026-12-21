import { test } from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_LIMIT,
  getPagination,
  limitSql,
  setPaginationHeaders,
} from "../utils/pagination.js";

test("no page or limit means no pagination", () => {
  assert.equal(getPagination(undefined), null);
  assert.equal(getPagination({}), null);
  assert.equal(limitSql(null), "");
});

test("page and limit are turned into an offset", () => {
  assert.deepEqual(getPagination({ page: 3, limit: 10 }), {
    page: 3,
    limit: 10,
    offset: 20,
  });
});

test("defaults are used when only one value is given", () => {
  assert.deepEqual(getPagination({ page: 2 }), {
    page: 2,
    limit: DEFAULT_LIMIT,
    offset: DEFAULT_LIMIT,
  });
  assert.deepEqual(getPagination({ limit: 5 }), {
    page: 1,
    limit: 5,
    offset: 0,
  });
});

test("limitSql writes LIMIT and OFFSET", () => {
  assert.equal(
    limitSql({ page: 2, limit: 10, offset: 10 }),
    " LIMIT 10 OFFSET 10",
  );
});

test("headers are sent only for paginated requests", () => {
  const sent = [];
  const res = { set: (headers) => sent.push(headers) };

  setPaginationHeaders(res, null, 50);
  assert.equal(sent.length, 0);

  setPaginationHeaders(res, { page: 2, limit: 20, offset: 20 }, 45);
  assert.deepEqual(sent[0], {
    "X-Total-Count": "45",
    "X-Page": "2",
    "X-Limit": "20",
    "X-Total-Pages": "3",
  });
});
