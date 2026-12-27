import { test } from "node:test";
import assert from "node:assert/strict";
import { approvedHybrid } from "../src/lib/ai/hybrid-approval.ts";
test("public hybrid retrieval fails closed for absent, disabled, or mismatched approval", () => {
  for (const p of [null, undefined, { hybrid: false, approvedVersion: "v" }, { hybrid: true, approvedVersion: "old" }])
    assert.equal(approvedHybrid(p, "v"), false);
  assert.equal(approvedHybrid({ hybrid: true, approvedVersion: "v" }, "v"), true);
  assert.equal(approvedHybrid(null, "v", true), true);
});
