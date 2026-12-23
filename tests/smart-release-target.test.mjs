import { test } from "node:test";
import assert from "node:assert/strict";
import { releaseTarget, verifyIndexTarget } from "../scripts/smart-release-target.mjs";
const base = { SMART_RELEASE_TARGET: "staging", SMART_WORKSPACE_URL: "https://preview.example.com", SMART_EXPECTED_WORKSPACE_ORIGIN: "https://preview.example.com" };
test("release target must be explicit, exact, and not canonical production for staging", () => {
  assert.deepEqual(releaseTarget(base), { stage: "staging", origin: "https://preview.example.com" });
  assert.throws(() => releaseTarget({ ...base, SMART_EXPECTED_WORKSPACE_ORIGIN: "https://evil.example" }));
  assert.throws(() => releaseTarget({ ...base, SMART_EXPECTED_WORKSPACE_ORIGIN: "https://workspace.octalve.com", SMART_WORKSPACE_URL: "https://workspace.octalve.com" }));
  assert.throws(() => releaseTarget({ ...base, SMART_RELEASE_TARGET: "production" }));
});
test("index status must match stage, corpus, model and full inventory", async () => {
  const params = { stage: "staging", version: "a".repeat(64), model: "text-embedding-3-small", count: 60 };
  const result = { environment: "staging", version: params.version, model: params.model, count: 60 };
  assert.deepEqual(await verifyIndexTarget(async () => result, params), result);
  for (const bad of [{environment:"production"},{count:59},{model:"wrong"},{version:"b".repeat(64)}])
    await assert.rejects(verifyIndexTarget(async () => ({...result,...bad}), params));
  await assert.rejects(verifyIndexTarget(async () => ({...result,count:0,model:null}), params));
  await verifyIndexTarget(async () => ({...result,count:0,model:null}), {...params,allowEmpty:true});
});
