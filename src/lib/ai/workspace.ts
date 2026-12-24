import {
  duration,
  usageCount,
  type MetricSink,
  type RuntimePolicy,
} from "./telemetry";
import {
  createHash,
  createHmac,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import { PUBLIC_KNOWLEDGE } from "./knowledge/catalog";
import { previewCookie } from "./preview-access";

export const EMBEDDING_PROVIDER = process.env.SMART_EMBEDDING_PROVIDER === "gemini" ? "gemini" : "openai";
export const EMBEDDING_MODEL = EMBEDDING_PROVIDER === "gemini" ? "gemini-embedding-001" : "text-embedding-3-small";
export function embeddingConfigured() {
  return Boolean(process.env.SMART_EMBEDDING_API_KEY ||
    (EMBEDDING_PROVIDER === "gemini" ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY));
}
export const DIMENSIONS = 768;
export const corpusVersion = createHash("sha256")
  .update(
    JSON.stringify([
      EMBEDDING_MODEL,
      DIMENSIONS,
      [...PUBLIC_KNOWLEDGE].sort((a, b) => a.id.localeCompare(b.id)),
    ]),
  )
  .digest("hex");

export function gatewayEnabled() {
  return (
    process.env.SMART_WORKSPACE_ENABLED === "true" &&
    !!process.env.SMART_WORKSPACE_SERVICE_TOKEN &&
    process.env.SMART_WORKSPACE_SERVICE_TOKEN.length >= 32
  );
}

export async function workspaceRequest(
  action: string,
  payload: object,
  options: { signal?: AbortSignal; index?: boolean; benchmark?: boolean } = {},
) {
  const origin = new URL(
    process.env.SMART_WORKSPACE_URL || "https://workspace.octalve.com",
  );
  if (origin.protocol !== "https:" || origin.username || origin.password)
    throw new Error("Invalid Workspace origin");
  const token = options.index
    ? process.env.SMART_WORKSPACE_INDEX_TOKEN
    : process.env.SMART_WORKSPACE_SERVICE_TOKEN;
  if (!token || token.length < 32) throw new Error("Workspace unavailable");
  const deadline = AbortSignal.timeout(options.index ? 90_000 : options.benchmark ? 15_000 : 4000);
  const signal = options.signal ? AbortSignal.any([options.signal, deadline]) : deadline;
  const cookie = await previewCookie(origin, signal);
  const response = await fetch(new URL("/api/smart/internal", origin), {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify({ action, ...payload }),
    signal,
  });
  if (!response.ok) throw new Error(`Workspace request failed (HTTP ${response.status})`);
  return response.json();
}

export function validVector(value: unknown): value is number[] {
  return (
    Array.isArray(value) &&
    value.length === DIMENSIONS &&
    value.every(
      (v) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= 1,
    ) &&
    value.some((v) => v !== 0)
  );
}

export async function embed(
  input: string[],
  signal?: AbortSignal,
  onMetric?: MetricSink,
  kind: "query" | "document" = "query",
  benchmark = false,
): Promise<number[][]> {
  const started = performance.now();
  let outcome: "complete" | "failed" | "cancelled" = "failed";
  let inputTokens: number | null = null;
  try {
    const key =
      process.env.SMART_EMBEDDING_API_KEY ||
      (EMBEDDING_PROVIDER === "gemini" ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);
    if (!key) throw new Error("Embedding provider unavailable");
    const timeout = AbortSignal.timeout(input.length > 1 ? 60_000 : benchmark ? 15_000 : 2500);
    const combinedSignal = signal ? AbortSignal.any([signal, timeout]) : timeout;
    if (EMBEDDING_PROVIDER === "gemini") {
      const model = "models/" + EMBEDDING_MODEL;
      const taskType = kind === "document" ? "RETRIEVAL_DOCUMENT" : "RETRIEVAL_QUERY";
      const requests = input.map(text => ({
        model, content: { parts: [{ text }] }, taskType, outputDimensionality: DIMENSIONS,
      }));
      const single = requests.length === 1;
      const result = await fetch("https://generativelanguage.googleapis.com/v1beta/" + model + (single ? ":embedContent" : ":batchEmbedContents"), {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify(single ? requests[0] : { requests }),
        signal: combinedSignal,
      });
      if (!result.ok) throw new Error(`Gemini embedding provider failed (HTTP ${result.status})`);
      const json = await result.json();
      const data = single ? [json.embedding] : json.embeddings;
      if (!Array.isArray(data) || data.length !== input.length) throw new Error("Invalid Gemini embedding response");
      const vectors = data.map(entry => {
        const values = entry?.values;
        if (!Array.isArray(values) || values.length !== DIMENSIONS || !values.every(v => typeof v === "number" && Number.isFinite(v))) throw new Error("Invalid Gemini embedding");
        const norm = Math.hypot(...values);
        if (!Number.isFinite(norm) || norm <= 0) throw new Error("Invalid Gemini embedding norm");
        const normalized = values.map(v => v / norm);
        if (!validVector(normalized)) throw new Error("Invalid normalized Gemini embedding");
        return normalized;
      });
      inputTokens = usageCount(json.usageMetadata?.promptTokenCount);
      outcome = "complete";
      return vectors;
    }
    const result = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        dimensions: DIMENSIONS,
        input,
      }),
      signal: combinedSignal,
    });
    if (!result.ok) {
      // Never log provider bodies or exception messages: they can echo credentials or inputs.
      const error = await result.json().catch(() => null);
      const known = new Set(["insufficient_quota", "invalid_api_key", "rate_limit_exceeded", "model_not_found", "invalid_request_error", "permission_denied", "billing_hard_limit_reached", "account_deactivated"]);
      const code = [error?.error?.code, error?.error?.type].find((value) => typeof value === "string" && known.has(value)) ?? "unclassified";
      throw new Error(`Embedding provider failed (HTTP ${result.status}, ${code})`);
    }
    const json = await result.json();
    inputTokens = usageCount(json.usage?.prompt_tokens);
    const data = json.data;
    if (!Array.isArray(data) || data.length !== input.length)
      throw new Error("Invalid embedding response");
    const vectors: number[][] = [];
    for (const entry of data) {
      if (
        !Number.isInteger(entry.index) ||
        entry.index < 0 ||
        entry.index >= input.length ||
        vectors[entry.index] ||
        !validVector(entry.embedding)
      )
        throw new Error("Invalid embedding");
      vectors[entry.index] = entry.embedding;
    }
    outcome = "complete";
    return vectors;
  } finally {
    onMetric?.({
      provider: EMBEDDING_PROVIDER,
      model: EMBEDDING_MODEL,
      operation: "embedding",
      outcome:
        signal?.aborted && outcome !== "complete" ? "cancelled" : outcome,
      durationMs: duration(started),
      inputTokens,
      outputTokens: inputTokens === null ? null : 0,
    });
  }
}

export function mayEmbed(query: string) {
  // Do not forward identifiable or account-specific text to embedding providers.
  return (
    query.length <= 600 &&
    !/@|\d[\d\s()+-]{7,}\d|\b(password|secret|token|api.?key|invoice|refund|account|payment|ticket|my project|our project|project status|order|credentials)\b/i.test(
      query,
    )
  );
}

export type SemanticHit = { id: string; score: number };
export async function semanticSearch(
  query: string,
  signal?: AbortSignal,
  onMetric?: MetricSink,
  policy?: RuntimePolicy | null,
  strict = false,
): Promise<SemanticHit[]> {
  if (
    !gatewayEnabled() ||
    process.env.SMART_HYBRID_ENABLED !== "true" ||
    !mayEmbed(query) ||
    (process.env.SMART_ADMIN_CONTROL_ENABLED === "true" &&
      (!policy?.hybrid || policy.approvedVersion !== corpusVersion))
  )
    return [];
  try {
    const [vector] = await embed([query], signal, onMetric, "query", strict);
    const result = await workspaceRequest(
      "search",
      { version: corpusVersion, model: EMBEDDING_MODEL, vector },
      { signal, benchmark: strict },
    );
    if (result.version !== corpusVersion || !Array.isArray(result.hits) || !result.hits.length) {
      if (strict) throw new Error("Semantic index is missing or mismatched");
      return [];
    }
    return result.hits
      .filter(
        (h: SemanticHit) =>
          typeof h?.id === "string" &&
          Number.isFinite(h.score) &&
          h.score >= 0.55 &&
          h.score <= 1,
      )
      .slice(0, 8);
  } catch (error) {
    if (strict) {
      const message = error instanceof Error ? error.message : "";
      const safe = /^(?:Gemini embedding provider failed \(HTTP \d{3}\)|Workspace request failed \(HTTP \d{3}\)|Embedding provider failed \(HTTP \d{3}, [a-z_]+\)|Invalid Gemini embedding(?: response| norm)?|Invalid normalized Gemini embedding|Semantic index is missing or mismatched)$/.test(message) ? message : error instanceof Error && error.name === "TimeoutError" ? "Request timed out" : "Unclassified request failure";
      throw new Error("Semantic benchmark request failed: " + safe);
    }
    return []; // lexical retrieval remains authoritative during outages
  }
}

export function feedbackToken() {
  const key = process.env.SMART_FEEDBACK_SIGNING_KEY;
  if (!gatewayEnabled() || !key || key.length < 32) return undefined;
  const payload = `${randomUUID()}.${Date.now() + 24 * 60 * 60 * 1000}.${corpusVersion}`;
  return (
    payload + "." + createHmac("sha256", key).update(payload).digest("hex")
  );
}
export function verifyFeedback(token: unknown) {
  const key = process.env.SMART_FEEDBACK_SIGNING_KEY;
  if (
    !key ||
    key.length < 32 ||
    typeof token !== "string" ||
    token.length > 200
  )
    return null;
  const parts = token.split(".");
  if (
    parts.length !== 4 ||
    !/^[a-f0-9-]{36}$/.test(parts[0]) ||
    !/^\d{13}$/.test(parts[1]) ||
    !/^[a-f0-9]{64}$/.test(parts[2]) ||
    !/^[a-f0-9]{64}$/.test(parts[3]) ||
    Number(parts[1]) <= Date.now()
  )
    return null;
  const expected = createHmac("sha256", key)
    .update(parts.slice(0, 3).join("."))
    .digest();
  if (!timingSafeEqual(expected, Buffer.from(parts[3], "hex"))) return null;
  return { id: parts[0], version: parts[2] };
}

export async function readSmallRequest(request: Request) {
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (request.headers.has("origin") &&
      request.headers.get("origin") !== new URL(request.url).origin)
  )
    throw new Error("Invalid origin");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  let length = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 12000) {
        await reader.cancel();
        throw new Error("Request too large");
      }
      chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } finally {
    reader.releaseLock();
  }
}

let policyCache: { value: RuntimePolicy; expires: number } | null = null;
export async function loadRuntimePolicy(
  signal?: AbortSignal,
): Promise<RuntimePolicy | null> {
  if (process.env.SMART_ADMIN_CONTROL_ENABLED !== "true" || !gatewayEnabled())
    return null;
  if (policyCache && policyCache.expires > Date.now()) return policyCache.value;
  try {
    const p = await workspaceRequest(
      "policy",
      {},
      {
        signal: signal
          ? AbortSignal.any([signal, AbortSignal.timeout(1000)])
          : AbortSignal.timeout(1000),
      },
    );
    if (
      !Number.isSafeInteger(p.revision) ||
      typeof p.hybrid !== "boolean" ||
      typeof p.allowFallback !== "boolean" ||
      !["environment", "openai", "gemini"].includes(p.preferredProvider) ||
      !(
        p.approvedVersion === null ||
        (typeof p.approvedVersion === "string" &&
          /^[a-f0-9]{64}$/.test(p.approvedVersion))
      )
    )
      return null;
    policyCache = { value: p, expires: Date.now() + 30000 };
    return p;
  } catch {
    return null;
  }
}
