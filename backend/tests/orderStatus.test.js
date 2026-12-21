import { test } from "node:test";
import assert from "node:assert/strict";

import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  canMoveOrder,
  CUSTOMER_CANCELLABLE,
} from "../utils/orderStatus.js";

test("allows the normal order flow", () => {
  assert.ok(canMoveOrder("pending", "processing"));
  assert.ok(canMoveOrder("processing", "shipped"));
  assert.ok(canMoveOrder("shipped", "delivered"));
});

test("allows cancelling only before shipping", () => {
  assert.ok(canMoveOrder("pending", "cancelled"));
  assert.ok(canMoveOrder("processing", "cancelled"));
  assert.ok(!canMoveOrder("shipped", "cancelled"));
});

test("delivered and cancelled orders are final", () => {
  for (const to of ORDER_STATUSES) {
    assert.ok(!canMoveOrder("delivered", to));
    assert.ok(!canMoveOrder("cancelled", to));
  }
});

test("rejects skipping steps, going back and unknown statuses", () => {
  assert.ok(!canMoveOrder("pending", "delivered"));
  assert.ok(!canMoveOrder("shipped", "processing"));
  assert.ok(!canMoveOrder("pending", "pending"));
  assert.ok(!canMoveOrder("unknown", "pending"));
  assert.ok(!canMoveOrder("pending", "unknown"));
});

test("payment statuses are unpaid and paid", () => {
  assert.deepEqual(PAYMENT_STATUSES, ["unpaid", "paid"]);
});

test("customers can cancel only pending orders", () => {
  assert.deepEqual(CUSTOMER_CANCELLABLE, ["pending"]);

  // Every status a customer may cancel from must be a legal move to cancelled.
  for (const from of CUSTOMER_CANCELLABLE) {
    assert.ok(canMoveOrder(from, "cancelled"));
  }
});
