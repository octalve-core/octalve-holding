import { NextRequest, NextResponse } from "next/server";
import { generateAnswerStream } from "@/lib/ai/answer";
import { retrieveWebsiteContext } from "@/lib/ai/retrieve";
import { selectPrimaryCta } from "@/lib/ai/octalve-links";
import {
  detectBusinessContext,
  detectOctalveModels,
  getPromptSuggestionsFromMatches,
} from "@/lib/ai/octalve-models";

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

function buildRetrievalQuery(messages: ChatMessage[]) {
  const recentUserMessages = messages
    .filter((message) => message.role === "user")
    .slice(-3)
    .map((message) => message.content);

  return recentUserMessages.join(" \n ");
}

function toSseFrame(event: string, payload: unknown) {
  return `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
}

function userFacingErrorMessage() {
  return "Octalve Smart could not complete the live AI response right now. Please try again in a moment.";
}

/** Bound customer-facing retrieval latency without cancelling shared crawler refreshes. */
async function retrieveWithDeadline(query: string, signal: AbortSignal) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let listener: (() => void) | undefined;
  try {
    return await Promise.race([
      retrieveWebsiteContext(query),
      new Promise<never>((_, reject) => {
        listener = () => reject(new Error("Request cancelled"));
        if (signal.aborted) listener();
        else signal.addEventListener("abort", listener, { once: true });
        timer = setTimeout(
          () => reject(new Error("Retrieval timed out")),
          12_000,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
    if (listener) signal.removeEventListener("abort", listener);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (Number(request.headers.get("content-length")) > 128_000) {
      return NextResponse.json(
        { error: "Request too large." },
        { status: 413 },
      );
    }
    const raw = await request.text();
    if (raw.length > 128_000)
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
    if (!latestUserMessage?.content)
      return NextResponse.json(
        { error: "A user message is required." },
        { status: 400 },
      );

    const retrievalQuery = buildRetrievalQuery(messages);
    const businessContext = detectBusinessContext(latestUserMessage.content);
    const recommendedModels = detectOctalveModels(
      latestUserMessage.content,
      businessContext,
      3,
    );
    const encoder = new TextEncoder();
    const abort = new AbortController();
    const deadline = AbortSignal.timeout(56_000);
    const signal = AbortSignal.any([abort.signal, request.signal, deadline]);
    let cancelled = false;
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
          let retrieval = {
            context: "",
            sources: [] as Awaited<
              ReturnType<typeof retrieveWebsiteContext>
            >["sources"],
            strongMatch: false,
          };
          try {
            retrieval = await retrieveWithDeadline(retrievalQuery, signal);
          } catch {
            if (signal.aborted) throw new Error("Request cancelled");
            console.warn(
              "[api/chat] Knowledge retrieval unavailable; using existing guided fallback.",
            );
          }
          if (signal.aborted) throw new Error("Request cancelled");
          send("meta", {
            sources: retrieval.sources,
            mode: retrieval.strongMatch ? "website-first" : "fallback-guided",
            prompts: getPromptSuggestionsFromMatches(
              latestUserMessage.content,
              businessContext,
              recommendedModels,
            ),
            cta: selectPrimaryCta({
              text: latestUserMessage.content,
              businessContext,
              recommendedModels,
              sources: retrieval.sources,
            }),
          });
          send("status", { phase: "generating" });
          for await (const chunk of generateAnswerStream({
            messages,
            context: retrieval.context,
            strongMatch: retrieval.strongMatch,
            sources: retrieval.sources,
            recommendedModels,
            signal,
          })) {
            if (signal.aborted) throw new Error("Request cancelled");
            if (!chunk) continue;
            if (chunk.trim()) wroteAnyText = true;
            send("delta", { text: chunk });
          }
          if (!wroteAnyText) throw new Error("No text returned");
          send("done", { ok: true });
        } catch {
          if (canWrite()) {
            console.warn("[api/chat] AI response incomplete");
            send("error", { message: userFacingErrorMessage() });
            send("done", { ok: false, partial: wroteAnyText });
          }
        } finally {
          clearInterval(heartbeat);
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
        "Cache-Control": "no-cache, no-transform",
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
