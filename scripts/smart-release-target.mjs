/** Explicit target pin and live index inventory prevent accidental production writes. */
export function releaseTarget(env = process.env) {
  const stage = env.SMART_RELEASE_TARGET;
  if (!["staging", "production"].includes(stage)) throw new Error("Explicit SMART_RELEASE_TARGET required");
  const origin = new URL(env.SMART_WORKSPACE_URL || "");
  const expected = new URL(env.SMART_EXPECTED_WORKSPACE_ORIGIN || "");
  if (origin.protocol !== "https:" || origin.origin !== expected.origin ||
      origin.username || origin.password || expected.username || expected.password ||
      origin.pathname !== "/" || expected.pathname !== "/" || origin.search || origin.hash ||
      expected.search || expected.hash) throw new Error("Workspace release target mismatch");
  const production = ["workspace.octalve.com", "octalve-workspace.vercel.app", "octalve-suite-portal.vercel.app"];
  if (stage === "staging" && production.includes(origin.hostname))
    throw new Error("Staging release cannot target production");
  if (stage === "production" && origin.hostname !== "workspace.octalve.com")
    throw new Error("Production release must target the canonical Workspace origin");
  return { stage, origin: origin.origin };
}
export async function verifyIndexTarget(workspaceRequest, { stage, version, model, count, allowEmpty = false }) {
  const result = await workspaceRequest("index-status", { version, model }, { index: true });
  if (result.environment !== stage || result.version !== version ||
      !Number.isSafeInteger(result.count) ||
      !(result.count === count && result.model === model ||
        allowEmpty && result.count === 0 && result.model === null))
    throw new Error("Workspace environment or index inventory mismatch");
  return result;
}
