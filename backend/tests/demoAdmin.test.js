import test from "node:test";
import assert from "node:assert/strict";
import { isReadOnlyDemoAdmin } from "../utils/demoAdmin.js";

const admin = { role: "admin", email: "admin@gmail.com" };

test("blocks only the demo admin", () => {
  assert.equal(isReadOnlyDemoAdmin(admin, "Admin@Gmail.com "), true);
  assert.equal(isReadOnlyDemoAdmin(admin, "other@example.com"), false);
  assert.equal(isReadOnlyDemoAdmin(admin, undefined), false);
  assert.equal(isReadOnlyDemoAdmin({ ...admin, role: "customer" }, admin.email), false);
});
