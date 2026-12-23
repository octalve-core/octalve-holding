import { after, NextRequest, NextResponse } from "next/server";
import {
  generateAnswerStream,
  ProviderStreamError,
} from "../../../lib/ai/answer";
import {
  buildRetrievalQuery,
  directPublicAnswer,
  retrieveWebsiteContext,
  supportCta,
} from "../../../lib/ai/retrieve";

import { randomUUID } from "node:crypto";
import { duration, type ProviderMetric } from "../../../lib/ai/telemetry";
import {
  feedbackToken,
  gatewayEnabled,
  workspaceRequest,
  corpusVersion,
  loadRuntimePolicy,
} from "../../../lib/ai/workspace";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

function normalizeMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) return [];

  return input
    .filter(
      (item): item is ChatMessage =>
        !!item &&
        typeof item === "object" &&
        (item as ChatMessage).role !== undefined &&
        (item as ChatMessage).content !== undefined,
    )
    .filter(
      (item) =>
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string",
    )
    .map((item) => ({
      role: item.role,
      content: item.content.trim().replace(/\s+\n/g, "\n").slice(0, 3000),
    }))
    .filter((item) => item.content.length > 0)
    .slice(-12);
}

function toSseFrame(event: string, payload: unknown) {
  return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}

function userFacingErrorMessage() {
  return "Octalve Smart could not complete the live AI response right now. Please try again in a moment.";
}

const MAX_BODY_BYTES = 128_000;

async function readBoundedBody(request: NextRequest) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let raw = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return raw + decoder.decode();
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      raw += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request too large." },
        { status: 413 },
      );
    }
    const raw = await readBoundedBody(request);
    if (raw === null)
      return NextResponse.json(
        { error: "Request too large." },
        { status: 413 },
      );
    let body: { messages?: unknown };
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    const messages = normalizeMessages(body?.messages);
    const latestUserMessage = [...messages]
      .reverse()
      .find((message) => message.role === "user");
    if (!latestUserMessage?.content || messages.at(-1)?.role !== "user")
      return NextResponse.json(
        { error: "A user message is required." },
        { status: 400 },
      );

    const retrievalQuery = buildRetrievalQuery(messages);
    const encoder = new TextEncoder();
    const abort = new AbortController();
    const deadline = AbortSignal.timeout(56_000);
    const signal = AbortSignal.any([abort.signal, request.signal, deadline]);
    let cancelled = false;
    const record =
      process.env.SMART_TELEMETRY_ENABLED === "true" && gatewayEnabled();
    const start = performance.now();
    const calls: ProviderMetric[] = [];
    let outcome: "complete" | "partial" | "failed" | "cancelled" = "failed",
      mode: "lexical" | "hybrid" | "unavailable" = "unavailable",
      strongMatch = false,
      directUsed = false,
      retrievalMs = 0;
    let elapsed = 0;
    let finishMetrics: () => void = () => {};
    if (record) {
      const finished = new Promise<void>((resolve) => {
        finishMetrics = resolve;
      });
      after(async () => {
        await finished;
        try {
          await workspaceRequest("telemetry", {
            id: randomUUID(),
            version: corpusVersion,
            outcome,
            mode,
            strongMatch,
            direct: directUsed,
            durationMs: elapsed,
            retrievalMs,
            calls,
          });
        } catch {
          /* Observability must not change customer response. */
        }
      });
    }
    const onMetric = (m: ProviderMetric) => {
      if (record && calls.length < 12) calls.push(m);
    };
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const canWrite = () =>
          !cancelled && !request.signal.aborted && !abort.signal.aborted;
        const send = (event: string, payload: unknown) => {
          if (canWrite())
            controller.enqueue(encoder.encode(toSseFrame(event, payload)));
        };
        const heartbeat = setInterval(() => {
          if (canWrite()) controller.enqueue(encoder.encode(": keepalive\n\n"));
        }, 10_000);
        let wroteAnyText = false;
        try {
          send("status", { phase: "retrieving" });
          const retrievalStarted = performance.now();
          const policy = await loadRuntimePolicy(signal);
          const retrieval = await retrieveWebsiteContext(
            retrievalQuery,
            signal,
            onMetric,
            policy,
          );
          retrievalMs = duration(retrievalStarted);
          mode = retrieval.retrievalMode;
          strongMatch = retrieval.strongMatch;
          if (signal.aborted) throw new Error("Request cancelled");
          send("meta", {
            sources: retrieval.sources,
            knowledgeVersion: retrieval.corpusVersion,
            mode: retrieval.strongMatch ? "website-first" : "fallback-guided",
            prompts:
              retrieval.documents[0]?.id === "workspace"
                ? ["How do I contact Octalve?", "What is Octalve Workspace?"]
                : [
                    "What services does Octalve provide?",
                    "How do I contact Octalve?",
                  ],
            cta: supportCta(
              retrievalQuery,
              retrieval.strongMatch ? retrieval.documents : [],
            ),
          });
          send("status", { phase: "generating" });
          const direct = directPublicAnswer(
            latestUserMessage.content,
            retrieval.documents,
          );
          if (direct) {
            directUsed = true;
            wroteAnyText = true;
            send("delta", { text: direct });
          } else
            for await (const chunk of generateAnswerStream({
              messages,
              context: retrieval.context,
              strongMatch: retrieval.strongMatch,
              sources: retrieval.sources,
              signal,
              onMetric,
              policy,
            })) {
              if (signal.aborted) throw new Error("Request cancelled");
              if (!chunk) continue;
              if (chunk.trim()) wroteAnyText = true;
              send("delta", { text: chunk });
            }
          if (!wroteAnyText) throw new Error("No text returned");
          outcome = "complete";
          send("done", { ok: true, feedbackToken: feedbackToken() });
        } catch (error) {
          outcome =
            cancelled || request.signal.aborted || abort.signal.aborted
              ? "cancelled"
              : wroteAnyText
                ? "partial"
                : "failed";
          if (canWrite()) {
            console.warn("[api/chat] AI response incomplete", {
              reason:
                error instanceof ProviderStreamError
                  ? error.kind
                  : signal.aborted
                    ? "deadline_or_cancel"
                    : "unexpected",
              partial: wroteAnyText,
            });
            send("error", { message: userFacingErrorMessage() });
            send("done", { ok: false, partial: wroteAnyText });
          }
        } finally {
          clearInterval(heartbeat);
          elapsed = duration(start);
          finishMetrics();
          if (!cancelled) {
            try {
              controller.close();
            } catch {
              /* Already closed by the transport. */
            }
          }
        }
      },
      cancel() {
        cancelled = true;
        abort.abort();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch {
    console.warn("[api/chat] Unable to start response");
    return NextResponse.json(
      { error: "Unable to start Octalve Smart." },
      { status: 500 },
    );
  }
}
