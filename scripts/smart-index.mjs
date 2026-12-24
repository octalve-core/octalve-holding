import { mkdtempSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { releaseTarget, verifyIndexTarget } from "./smart-release-target.mjs";
const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL("..", import.meta.url));
const out = mkdtempSync(path.join(root, ".smart-index-"));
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
      "src/lib/ai/workspace.ts",
    ],
    { cwd: root, encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  const { PUBLIC_KNOWLEDGE } = require(
    path.join(out, "lib/ai/knowledge/catalog.js"),
  );
  const { corpusVersion, EMBEDDING_MODEL, embed, workspaceRequest } = require(
    path.join(out, "lib/ai/workspace.js"),
  );
  const docs = PUBLIC_KNOWLEDGE.filter((d) => d.visibility === "public");
  console.log(
    JSON.stringify({
      version: corpusVersion,
      documents: docs.length,
      model: EMBEDDING_MODEL,
    }),
  );
  if (process.argv.includes("--apply")) {
    if (
      !process.env.SMART_WORKSPACE_URL ||
      !process.env.SMART_WORKSPACE_INDEX_TOKEN
    )
      throw new Error("Explicit target URL and index token required");
    const { stage } = releaseTarget();
    const inventory = await verifyIndexTarget(workspaceRequest, {
      stage, version: corpusVersion, model: EMBEDDING_MODEL, count: docs.length, allowEmpty: true,
    });
    if (inventory.count === docs.length) {
      console.log("Exact corpus already indexed; verified count and model. No repeated embedding calls.");
    } else {
    const entries = [];
    for (let i = 0; i < docs.length; i += 20) {
      const batch = docs.slice(i, i + 20);
      const vectors = await embed(
        batch.map((d) => [d.title, d.aliases.join(", "), d.text].join("\n")),
        undefined, undefined, "document",
      );
      batch.forEach((d, j) =>
        entries.push({ id: d.id, embedding: vectors[j] }),
      );
    }
    const result = await workspaceRequest(
      "index",
      { version: corpusVersion, model: EMBEDDING_MODEL, documents: entries },
      { index: true },
    );
    if (result.version !== corpusVersion || result.count !== docs.length)
      throw new Error("Index verification failed");
    await verifyIndexTarget(workspaceRequest, {
      stage, version: corpusVersion, model: EMBEDDING_MODEL, count: docs.length,
    });
    console.log("Index imported successfully.");
    }
  } else
    console.log(
      "Dry run only. Pass --apply after the target database and public sources have been reviewed.",
    );
} finally {
  rmSync(out, { recursive: true, force: true });
}
