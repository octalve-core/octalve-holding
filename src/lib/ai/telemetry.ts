export type ProviderMetric = {
  provider: "openai" | "gemini";
  model: string;
  operation: "answer" | "embedding";
  outcome: "complete" | "failed" | "output_limit" | "cancelled";
  durationMs: number;
  inputTokens: number | null;
  outputTokens: number | null;
};
export type MetricSink = (call: ProviderMetric) => void;
export type RuntimePolicy = {
  revision: number;
  approvedVersion: string | null;
  hybrid: boolean;
  preferredProvider: "environment" | "openai" | "gemini";
  allowFallback: boolean;
};
export function usageCount(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= 10000000
    ? value
    : null;
}
export function duration(start: number) {
  return Math.max(0, Math.min(120000, Math.round(performance.now() - start)));
}
export function providerConfigured(provider: string) {
  return provider === "openai"
    ? Boolean(
        process.env.OPENAI_API_KEY?.trim() && process.env.OPENAI_MODEL?.trim(),
      )
    : provider === "gemini"
      ? Boolean(
          process.env.GEMINI_API_KEY?.trim() &&
          process.env.GEMINI_MODEL?.trim(),
        )
      : false;
}
