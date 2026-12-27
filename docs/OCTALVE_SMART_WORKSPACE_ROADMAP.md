# Octalve Smart: public website and Workspace integration

## Phase 01 — website widget

The public website remains the unauthenticated entry point. Octalve Smart opens from
the hero or launcher as a non-modal, bottom-right dark panel. Minimise does not
cancel generation. Explicit Stop cancels the active request; retry replaces only
the final response. A new chat requires confirmation if the conversation contains
user messages. Same-tab navigation retains the root provider. Reload recovery
uses bounded, per-tab sessionStorage (up to 60 messages, 24-hour inactivity expiry);
it is not account history, and navigating across origins interrupts active streams.
Avoid requesting credentials or other sensitive information in public chat.
Existing server providers and configuration are preserved. The default per-provider
timeout is 42 seconds (bounded to 1–55 seconds), output budget 1800 tokens, overall
server deadline 56 seconds, function maximum 60 seconds, browser deadline 75 seconds.
A 12-second retrieval deadline falls back to the pre-existing guided mode; shared
crawler refreshes are not cancelled by an individual visitor. Environment values
may override provider defaults. Fallback remains opt-in and is never concatenated
after a primary provider starts emitting text.

The SSE contract has status, meta, delta, error, and done events; only explicit
successful done plus non-empty text counts as complete. User cancellation,
provider failure and network EOF preserve any partial text and do not imply success.
Related sources are retrieval candidates, not verified claim-level citations.
The Contact support link goes to the existing contact page; it is not live handoff.

## Workspace repository audit (read-only)

Reviewed `octalve-core/octalve-workspace` main at
`249ea618aa9520a4acf7715f50fae7170b1aaf7f` (22 December 2026).
The main website hero already links to https://workspace.octalve.com.
Workspace uses Next.js App Router, Prisma 7, PostgreSQL, Better Auth, and a
role-aware client/staff/manager/admin interface. Reuse the following:

- ProjectRequest, Project, ProjectPhase, Deliverable, ProjectTemplate and approval workflows.
- PhaseMessage and /api/messages/[phaseId] — current project-scoped discussions.
- Notification, notification-service, EmailTemplate, email-service and SupportSetting.
- ProjectPayment, PaymentTransaction, WalletTopUp and WalletLedgerEntry. Finance remains the authoritative system, not AI.
- Client support page and project context, existing AIAssistant.tsx and lib/ai.ts.
  Those AI helpers are largely heuristic/local; replace them with the shared
  intelligence gateway after tests rather than develop independent bots.

## Before exposing private tools

1. Pin Better Auth version instead of latest and verify account security/roles.
   auth.ts declares role as an additional field without explicit input:false;
   make the role server-owned and test signup/profile update cannot set roles.
   This is a code-level risk, not a demonstrated production exploit. Review admin
   plugin permissions and do not enable email verification until the existing
   stub callback invokes a working approved email transport.
2. Check every project/phase/message/deliverable/payment/wallet endpoint with two
   unrelated clients, assigned/unassigned staff, managers and disabled users.
   Never trust a role, account, project ID or token supplied by an LLM.
3. Add paginated message queries, validated lengths and types, idempotent posting,
   permission-filtered DTOs and explicit audience boundaries. Existing phase
   threads should not be used to expose internal-only notes to clients.
4. Audit notifications, file access, webhook/payment permissions, and migration
   discipline. No production db:push, payment writes or secret transfer in the AI project.
5. Maintain host-only Workspace session cookies. Initially redirect to Workspace
   for authentication and carry only an opaque, short-lived, one-use handoff
   reference (no transcript, email, project ID or secrets in URL); redeem server-side
   after authentication and explicit consent. Only add broader SSO if necessary.

## Target architecture

- Holding: public company website, anonymous Smart chat, lead capture, public
  support entry; public knowledge only.
- Workspace: account identity, client/project lifecycle, staff communication,
  authenticated support inbox, ticket ownership, payments, audit and AI admin.
- Shared intelligence: server-side library/service with versioned request/response
  contracts, provider adapters, public/private scoped retrieval, evaluations and
  tool registry. Start as a Workspace-hosted internal API (or shared package)
  with narrow service credentials, audience/scopes, replay prevention and rate limits.
  Keep credentials server-side, do not share raw database credentials with Holding.
- Python: offline ingestion, deduplication, quality evaluation, multilingual
  retrieval and issue clustering. Add a separately deployed worker only when
  justified by measured performance; no GPU/foundation-model training requirement.

## Phases 02–06

02 Knowledge: a shared approved catalogue for founder, leadership, models,
services, packages, availability, cases, documentation, policies; source/version,
visibility, author/reviewer, updatedAt and provenance. Collect transactional
facts through typed API tools instead of indexing private customer information.
Use PostgreSQL and pgvector, with separate public/private scopes, metadata
filtering and lexical + vector search. Ingestion from source/deployment and scheduled
reconciliation; never crawl arbitrary supplied URLs. Confirm production database
extensions and migration compatibility before implementation.

03 Retrieval: query rewrite, hybrid result fusion, optional reranker, calibrated
abstention, role-aware chat history, citations tied to source versions, evaluation
suite with deterministic facts, negative examples and malicious documents.
Benchmark retrieval before adding an extra Python service. Keep model and index
version logs, omit private context from diagnostic logs.

04 Support and communication: add SupportConversation, SupportMessage,
SupportTicket, TicketAssignment and events, with customer ownership and
visibility (client-visible vs authorised internal notes). Reuse PhaseMessage for
project-specific threads, link tickets to projects optionally. Use server-generated
reference, category, priority, status, assigned team, explicit customer consent
for attaching transcript and a confirmed handoff. Start with cursor pagination,
polling/refetch + existing notifications; add durable events and authenticated
realtime transport when needed, email alerts only on approved notification policy.
Support state: open, awaiting customer, assigned, resolved, reopened. A human
takes ownership without AI sending contradictory replies. Phase/project status
reads are server-authorized; project request drafts and posting require confirmation.
No automatic payment/refund, approval, wallet changes or admin actions.

05 Learning: explicit feedback (helpful/not helpful), redacted issue samples,
cluster gaps, propose articles, human review, publish version, re-index, test and
roll back. Python sklearn/Sentence Transformers can support clustering and
reranking. Never learn from unreviewed customer conversations or use them as
globally retrievable knowledge. First target 200 representative evals, no cross-account
access, deterministic current package/fee facts, support handoff integration tests.

06 Admin: Workspace owns the AI Knowledge, Support Inbox, Conversation
Analytics, Learning Review, evaluation and audit UI. Staff see only applicable
queues and projects. Monitor response completion, latency, retrieval recall,
citation accuracy, verified resolution, customer satisfaction, escalation and
provider cost. Roll out in staging, then pilot and canary; support staffing, retention
and approved company content must be confirmed. Keep Cloud and Vault separate
systems; integrate their minimal authorised APIs later.

## Verification

- `node --experimental-strip-types --test tests/smart-stream.test.mjs` (Node 22.6+).
- `pnpm typecheck`, targeted ESLint, `pnpm build` in the complete checkout.
- Browser test using the existing hero and launcher, with mocked SSE and viewport
  matrices including narrow portrait and landscape. Check open, minimise,
  reopen during/after stream, stop, retry without duplicate user prompt, reset,
  same-origin navigation, reload recovery, multiple streams, and package modal priority.
- Production smoke test after deployment: real configured provider, long reply,
  cancel, mobile physical keyboard, browser reload. Test no credentials in logs.
  Do not require creating or modifying any live customer records.

References: Better Auth cookies and server-owned fields (https://better-auth.com/docs/concepts/cookies,
https://better-auth.com/docs/concepts/typescript), OWASP API object authorization
(https://api-security.owasp.org/editions/2023/en/0xa1-broken-object-level-authorization/),
Vercel function duration (https://vercel.com/docs/functions/configuring-functions/duration),
Sentence Transformers reranking (https://sbert.net/examples/sentence_transformer/applications/retrieve_rerank/README.html).

## 23 December 2026 — knowledge foundation implementation

Phase 02 public source catalogue and deterministic facts; Phase 03 lexical
retrieval baseline and role-safe provider messages implemented. Review
[OCTALVE_SMART_KNOWLEDGE.md](OCTALVE_SMART_KNOWLEDGE.md) for exact coverage,
tests, constraints, and remaining gates. Embeddings, managed vector index,
authenticated tools, support ticketing, learning and dashboard are not live.

## Consolidated phases 03–05 — staging implementation

Companion Workspace release: `docs/SMART_PHASE_03_05_RELEASE.md`.
This code adds version-matched public embeddings (exact cosine retrieval, guarded
rank fusion, lexical fallback); a secure server-only Workspace gateway; consented
one-use category-only support handoff; signed, anonymous answer feedback; and
a Workspace support inbox and independent knowledge review. It intentionally
does not transfer transcripts or let generated answers mutate customer records.
The first semantic release is opt-in and conservative; calibrate on real evaluation
cases before activating. Index the exact catalogue from the deploying commit
with `node scripts/smart-index.mjs` (dry run) and `--apply` only on an approved
target. Offline `scripts/smart-evaluate.py` computes Recall@5, MRR and abstention
from labelled JSONL without customer data. Production migration, real provider
and full Workspace integration/authorization tests, the 200-case multilingual
benchmark, and activation are release gates, not implied by this commit.
Explicit feedback is associated with the public corpus version, not user identity
or chat content. Approved knowledge proposals require a reviewed source PR and
a new index version. No automatic model retraining or Vercel-specific storage.

## Phase 06 — Smart Intelligence Centre

Workspace reads privacy-preserving aggregate metrics and performs configurable single/dual Super Admin policy approval with fresh password verification. Holding sends only bounded outcome/latency/provider and provider-reported usage metadata after streaming, with opt-in flags and best-effort delivery. No prompts, outputs or customer records are used as telemetry. Provider credentials stay in server settings. Runtime control can only select configured providers, restrict fallback and approve the exact deployed knowledge index; the immutable source catalogue remains authoritative. See Workspace's `docs/SMART_PHASE_06_RELEASE.md`.

The new offline benchmark combines curated multilingual intents, separate catalogue coverage and more difficult challenge cases. Run `node scripts/smart-benchmark.mjs --write-report` for lexical baseline. Run `--hybrid` only with the explicit isolated Workspace target, populated index and approved embedding credentials. `--upload` uses the distinct index token and uploads scores, not questions. The challenge cases expose remaining lexical weaknesses; a lexical score is not hybrid performance or final answer accuracy. Benchmark output is synthetic developer-authored evidence requiring native-speaker and independent human validation before rollout. The hybrid release must meet the separate challenge gate, not only aggregate recall.

Public hybrid retrieval always requires an approved policy matching the deployed corpus, even if admin control is disabled or unavailable. Each public turn reads the current policy (no 30-second stale approval cache), so rollback affects new turns; an already running turn may finish. Only the explicit offline benchmark path may bypass policy approval to generate preapproval evidence. Workspace owns the policy and audit history; Holding cannot approve it.
