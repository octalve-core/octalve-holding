// Public retrieval always requires approval of the exact deployed corpus.
// strictBenchmark is used only by the operator's offline benchmark, not the chat route.
export function approvedHybrid(
  policy: { hybrid: boolean; approvedVersion: string | null } | null | undefined,
  corpusVersion: string,
  strictBenchmark = false,
) {
  return strictBenchmark || Boolean(policy?.hybrid && policy.approvedVersion === corpusVersion);
}
