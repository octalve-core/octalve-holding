# Octalve Smart — public knowledge release (Phase 02 / Phase 03 baseline)

## What changed

- Smart no longer performs a customer-request-time crawl. The previous implementation sampled a limited sitemap and website inventory, cached per server instance, and could omit public content or wait for network requests.
- `src/lib/ai/knowledge/catalog.ts` assembles a versioned-by-Git public index from the model configuration, shared Lab/Leap/Consult package modules, Suite price matrix, server-side Vault catalogue, leadership profiles, public portfolio and expressly reviewed contact and Workspace information. The current corpus contains 60 records. Only display-safe fields enter prompts. The Vault download file keys, customer records, credentials and payment details are excluded.
- Existing package cards and modals read the extracted package data; their visual designs and published prices are unchanged. The leadership card uses the founder's full name as shown on his dedicated official profile.
- Retrieval uses a local lexical BM25-style score, exact entity aliases, query intent, model filters and source deduplication. It is not an embedding search, and its relevance score is not a calibrated confidence probability. Follow-up turns inherit a preceding user question only when explicitly referential.
- Named simple prices, founder identity, straightforward Workspace/contact questions and private-account boundaries can be answered from approved facts without a provider. Comparative and advisory requests still use the streaming provider.
- The system prompt prioritizes approved evidence rather than legacy model suggestions; OpenAI and Gemini receive actual message roles. Related source links are retrieval candidates, not independently validated claim-level citations. The API rejects oversized UTF-8 bodies, rejects a trailing assistant turn, does not cache chat responses, and retains Phase 01 SSE completion and cancellation behavior.
- No production provider, payment, database, auth, environment variable or Workspace repository change is required. The legacy OCTALVE_CRAWL_* settings are no longer needed by chat. This release is intentionally public-only.

## Maintenance

Edit the original public source or its shared data module rather than copy prices into prompts. Where the knowledge catalogue contains reviewed editorial summaries (e.g., contact, Workspace and launch status), review those alongside changes to the cited source paths. Source paths are internal provenance; only official public URLs and facts enter the prompt. Vault catalogue price should be reconciled with the shop UI and checkout before each release. Do not add a confidential record, new source URL, or customer transcript to this public catalogue.

Run `pnpm smart:check` (Node 22.18+ or Node 24, with TypeScript installed) and `pnpm typecheck` before release. The knowledge suite exercises known names, negative cases, exact prices and billing periods, model separation, follow-up isolation, streaming provider request roles, body limits and offline direct answers. The SSE tests preserve UTF-8, fragmented frames and cancellation. Live generation and end-to-end smoke tests remain required for production provider changes. Review the results before merging.

## Research and next gates

The recommended next layer is hybrid retrieval (lexical plus vector), not blind model retraining. Start with the current approved source documents. OpenAI retrieval guidance explains semantic indexing and ranking thresholds; direct search and file-search hybrid configuration have different capabilities. A managed Postgres/pgvector index is a good fit after checking actual extension availability and deployment constraints. Keep public and private scopes separate. Use explicit document versions, reviewer/approval state and source hash; replace changed vectors atomically, never hold up public responses on index refresh. Benchmark recall@k, precision, abstention and latency on representative questions before turning on vector search.

- OpenAI retrieval: https://developers.openai.com/api/docs/guides/retrieval
- OpenAI conversation roles: https://developers.openai.com/api/docs/guides/conversation-state
- OWASP prompt injection: https://genai.owasp.org/llmrisk/llm01-prompt-injection/
- Better Auth additional fields: https://better-auth.com/docs/concepts/typescript
- OpenAI evaluation guidance: https://developers.openai.com/api/docs/guides/evaluation-best-practices
- OpenAI Evals migration (the hosted Evals API/dashboard closed 30 Nov 2026): https://developers.openai.com/api/docs/guides/evals

Phase 03 remaining: embedding generation and versioned storage; metadata-filtered hybrid ranking and confidence calibration; multilingual answer evaluation; model/provider latency and cost telemetry. Use an offline Python ingestion/evaluation worker if justified by corpus growth and measured quality, not a second chatbot. Keep personal data out of public embeddings and redact support samples before evaluation. Prefer local/CI eval tests and Promptfoo tooling over the retired hosted Evals API.

Phase 04 gate: the Workspace repository is the authority for clients, projects, phase discussions, approvals, and billing. Before exposing authenticated tools, confirm Better Auth's server-owned role field (`input: false`), pin the dependency, test against privileged-role injection with the admin plugin, verify email transport, and test cross-tenant access across every object endpoint. Create ticket and message workflows with consent, authorization, audit and explicit support ownership. Do not claim live handoff until ticket creation and human acceptance are verified. Use separate staging migrations, not production schema pushes.

Phase 05 gate: retain only consented/redacted feedback and question categories; staff review a proposed knowledge correction, update an authoritative source, create a reproducible eval, publish a new index version and monitor results. Do not automatically train on raw conversations or allow the customer-facing model to change its own knowledge.

Phase 06 gate: Workspace admin console for knowledge approvals, ticket queue, response quality, handoffs, latency, retrieval coverage and usage costs. Set baselines and alert thresholds from observed traffic. Add distributed rate limiting for anonymous inference before broad rollout; no in-memory per-instance limit should be represented as global protection. Roll out using a staging/preview canary and rollback procedure.

## Rollback

Revert the release commit through a new PR if necessary. There are no data migrations or irreversible customer changes. The prior Phase 01 widget and live crawler will be restored by reverting the code. Verify package cards and streamed chat after rollback.

## Production verification follow-up — 23 December 2026

After deploying the knowledge foundation, a live founder question completed correctly and linked to the official leadership profile. A live request to compare Lab website packages produced correct prices but ended in a partial-response state. The UI correctly marked it incomplete; the visible response alone could not identify the provider's precise terminal cause.

The follow-up release renders simple comparisons and catalogue lists directly from the approved Lab, Leap and Suite data, without relying on generated completion. The default per-call output budget is 4,096 tokens (provider environment overrides remain respected, within 128–8,192). A confirmed provider output-token limit can resume in the same answer, with at most two continuation requests under the existing total route deadline; exact repeated suffixes are trimmed. Transport errors, safety stops, and exhausted deadlines are never represented as completed answers. Safe failure categories are recorded without message content, provider secrets or raw error messages. Long arbitrary answers remain bounded by provider and function limits; a true transport outage may still require Retry.

The widget now renders standard Markdown headings, ordered and unordered lists, including asterisk bullets. Workspace's model card links directly to the HTTPS portal; the legacy /models/workspace route redirects safely. Public Nigeria and UK contact details are sourced from the current public contact/footer information. The regression suite now includes deterministic catalogue comparisons, output-limit continuation for both providers, and refusing to report an interrupted transport as successful.

Live recheck: the earlier Lab package comparison completed with all three exact prices and no partial-response warning. A longer generated Consult/Leap/Lab advisory response also completed. A continuation heading was observed adjoining the prior text, so a final formatting fix inserts missing Markdown boundaries and renders single-asterisk emphasis; a dedicated regression test covers the observed seam.
