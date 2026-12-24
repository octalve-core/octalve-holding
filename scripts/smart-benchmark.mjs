import { mkdtempSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { releaseTarget, verifyIndexTarget } from "./smart-release-target.mjs";
const require = createRequire(import.meta.url),
  root = fileURLToPath(new URL("..", import.meta.url));
const out = mkdtempSync(path.join(root, ".smart-benchmark-"));
const hybrid = process.argv.includes("--hybrid"),
  upload = process.argv.includes("--upload");
try {
  const r = spawnSync(
    process.execPath,
    [
      require.resolve("typescript/bin/tsc"),
      "--target",
      "es2022",
      "--module",
      "commonjs",
      "--moduleResolution",
      "node",
      "--esModuleInterop",
      "--strict",
      "--skipLibCheck",
      "--rootDir",
      "src",
      "--outDir",
      out,
      "src/lib/ai/retrieve.ts",
    ],
    { cwd: root, encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  const { PUBLIC_KNOWLEDGE } = require(
    path.join(out, "lib/ai/knowledge/catalog.js"),
  );
  const { retrieveWebsiteContext } = require(
    path.join(out, "lib/ai/retrieve.js"),
  );
  const { corpusVersion, EMBEDDING_MODEL, embeddingConfigured, workspaceRequest } = require(
    path.join(out, "lib/ai/workspace.js"),
  );
  process.env.SMART_HYBRID_ENABLED = hybrid ? "true" : "false";
  // Candidate evaluation bypasses the runtime policy flag only in this trusted offline job.
  process.env.SMART_ADMIN_CONTROL_ENABLED = "false";
  if (
    hybrid &&
    (!process.env.SMART_WORKSPACE_URL ||
      !process.env.SMART_WORKSPACE_SERVICE_TOKEN ||
      !embeddingConfigured() ||
      process.env.SMART_WORKSPACE_ENABLED !== "true")
  )
    throw new Error(
      "Hybrid benchmark requires isolated indexed Workspace and embedding credentials",
    );
  if (hybrid || upload) {
    const { stage } = releaseTarget();
    await verifyIndexTarget(workspaceRequest, {
      stage, version: corpusVersion, model: EMBEDDING_MODEL,
      count: PUBLIC_KNOWLEDGE.filter(d => d.visibility === "public").length,
    });
    if (hybrid && stage !== "staging") throw new Error("Hybrid benchmark must run in isolated staging");
  }
  const curated = JSON.parse(
    readFileSync(path.join(root, "scripts/smart-benchmark-cases.json"), "utf8"),
  );
  const cases = [...curated];
  for (const d of PUBLIC_KNOWLEDGE) {
    // Catalogue coverage tests are distinct from curated paraphrases, not independent real-user samples.
    const label = d.aliases[0] || d.title;
    for (const q of [
      "Tell me about " + label,
      "What does " + label + " include?",
    ])
      cases.push({
        locale: "en",
        query: q,
        expected: [d.id],
        class: "catalogue",
      });
  }
  const idSet = new Set(PUBLIC_KNOWLEDGE.map((d) => d.id));
  if (cases.some((c) => c.expected.some((id) => !idSet.has(id))))
    throw new Error("Unknown benchmark document");
  const digest = createHash("sha256")
    .update(JSON.stringify(cases))
    .digest("hex");
  const rows = [];
  for (const c of cases) {
    let result;
    for (let attempt = 0; ; attempt++) {
      try {
        result = await retrieveWebsiteContext(c.query, undefined, undefined, undefined, hybrid);
        break;
      } catch (error) {
        // Benchmark-only backoff; no retries are added to the customer request path.
        if (attempt >= 2 || !/HTTP (429|502|503|504)\)|Request timed out/.test(error.message))
          throw new Error(`Benchmark case ${rows.length + 1}/${cases.length} failed: ${error.message}`);
        console.log(`Benchmark case ${rows.length + 1}: retrying a transient failure`);
        await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1) * 10));
      }
    }
    const ids = result.documents.slice(0, 5).map((d) => d.id);
    const found = c.expected.filter((id) => ids.includes(id));
    const first = ids.findIndex((id) => c.expected.includes(id));
    rows.push({
      ...c,
      retrieved: ids,
      recall: c.expected.length ? found.length / c.expected.length : null,
      mrr: c.expected.length ? (first < 0 ? 0 : 1 / (first + 1)) : null,
      abstention: c.expected.length ? null : Number(!result.strongMatch),
      mode: result.retrievalMode,
    });
  }
  const average = (r, k) => {
    const a = r.map((x) => x[k]).filter((x) => x !== null);
    return a.length ? a.reduce((n, v) => n + v, 0) / a.length : null;
  };
  const summarize = (r) => ({
    count: r.length,
    recall: average(r, "recall"),
    mrr: average(r, "mrr"),
    abstention: average(r, "abstention"),
  });
  const locales = [...new Set(rows.map((r) => r.locale))].map((locale) => ({
    locale,
    ...summarize(rows.filter((r) => r.locale === locale)),
  }));
  const overall = summarize(rows),
    report = {
      version: corpusVersion,
      datasetHash: digest,
      mode: hybrid ? "hybrid" : "lexical",
      overall,
      locales,
      curated: summarize(rows.filter((r) => r.class === "curated")),
      challenge: summarize(rows.filter((r) => r.class === "challenge")),
      catalogue: summarize(rows.filter((r) => r.class === "catalogue")),
      hybridHitCases: rows.filter((r) => r.mode === "hybrid").length,
      failed: rows
        .filter((r) => r.recall === 0 || r.abstention === 0)
        .map((r) => ({
          locale: r.locale,
          query: r.query,
          expected: r.expected,
          retrieved: r.retrieved,
        })),
    };
  console.log(JSON.stringify(report, null, 2));
  if (process.argv.includes("--write-report"))
    writeFileSync(
      path.join(root, hybrid ? "docs/SMART_BENCHMARK_HYBRID.json" : "docs/SMART_BENCHMARK_BASELINE.json"),
      JSON.stringify(report, null, 2) + "\n",
    );
  if (upload) {
    if (
      !process.env.SMART_WORKSPACE_URL ||
      !process.env.SMART_WORKSPACE_INDEX_TOKEN
    )
      throw new Error(
        "Explicit benchmark upload target and index token required",
      );
    if (hybrid && report.hybridHitCases === 0)
      throw new Error(
        "No hybrid results observed: refuse misleading hybrid evaluation upload",
      );
    if (
      overall.abstention === null ||
      locales.some((l) => l.recall === null || l.mrr === null)
    )
      throw new Error("Incomplete benchmark");
    await workspaceRequest(
      "evaluation",
      {
        id: randomUUID(),
        version: corpusVersion,
        mode: report.mode,
        cases: overall.count,
        recall: overall.recall,
        mrr: overall.mrr,
        abstention: overall.abstention,
        challengeCases: report.challenge.count,
        challengeRecall: report.challenge.recall,
        hybridCases: report.hybridHitCases,
        datasetHash: digest,
        locales,
      },
      { index: true },
    );
    console.log("Evaluation summary uploaded (no questions or customer data).");
  }
} finally {
  rmSync(out, { recursive: true, force: true });
}
