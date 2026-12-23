import { test } from "node:test";
import assert from "node:assert/strict";
import { previewCookie } from "../src/lib/ai/preview-access.ts";
const origin = new URL("https://octalve-workspace-test-octalves-projects.vercel.app");
const env = { VERCEL_ENV: "preview", SMART_RELEASE_TARGET: "staging", SMART_WORKSPACE_PREVIEW_SHARE: "test-share-token-not-real-123456", SMART_EXPECTED_WORKSPACE_ORIGIN: origin.origin };
const signal = AbortSignal.timeout(1000);
test("without a share secret, normal production requests do not change", async () => {
  assert.equal(await previewCookie(new URL("https://workspace.octalve.com"), signal, {}, async () => { throw new Error("unexpected request"); }), undefined);
});
test("share authentication only targets the explicitly pinned preview origin", async () => {
  for (const [target, config] of [[origin, {...env, VERCEL_ENV:"production"}], [new URL("https://workspace.octalve.com"), env], [new URL("https://evil.vercel.app"), env]]) {
    await assert.rejects(previewCookie(target, signal, config, async () => { throw new Error("unexpected request"); }), /pinned staging/);
  }
});
test("share authentication obtains only a cookie from a same-origin redirect and caches briefly", async () => {
  let calls=0;
  const fake=async (url, options)=>{calls++;assert.equal(url.origin,origin.origin);assert.equal(url.searchParams.get("_vercel_share"),env.SMART_WORKSPACE_PREVIEW_SHARE);assert.equal(options.redirect,"manual");return new Response(null,{status:302,headers:{location:"/","set-cookie":"preview_test=synthetic-value; Secure; HttpOnly"}});};
  assert.equal(await previewCookie(origin, signal, env, fake), "preview_test=synthetic-value");
  assert.equal(await previewCookie(origin, signal, env, fake), "preview_test=synthetic-value");
  assert.equal(calls,1);
});
test("rejects cross-origin redirects or missing cookies instead of exposing credentials", async () => {
  const fresh={...env,SMART_WORKSPACE_PREVIEW_SHARE:"another-fake-token-for-tests-123"};
  await assert.rejects(previewCookie(origin,signal,fresh,async()=>new Response(null,{status:302,headers:{location:"https://evil.example/","set-cookie":"test=synthetic"}})),/authentication failed/);
  await assert.rejects(previewCookie(origin,signal,fresh,async()=>new Response(null,{status:302,headers:{location:"/"}})),/cookie unavailable/);
});
