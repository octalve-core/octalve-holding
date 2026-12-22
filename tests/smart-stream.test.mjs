import assert from "node:assert/strict";
import test from "node:test";
import { readSseEvents } from "../src/lib/ai/sse.ts";

function responseFromChunks(chunks) {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        for (const chunk of chunks)
          controller.enqueue(
            typeof chunk === "string" ? encoder.encode(chunk) : chunk,
          );
        controller.close();
      },
    }),
  );
}
async function collect(response) {
  const result = [];
  for await (const event of readSseEvents(response)) result.push(event);
  return result;
}

test("preserves UTF-8 and fragmented CRLF frames, including reminders", async () => {
  const bytes = new TextEncoder().encode(
    ': heartbeat\r\n\r\nevent: delta\r\ndata: {"text":"₦200,500"}\r\n\r\nevent: done\ndata: {"ok":true}\n\n',
  );
  const events = await collect(
    responseFromChunks(Array.from(bytes, (byte) => Uint8Array.of(byte))),
  );
  assert.deepEqual(events, [
    { event: "delta", data: '{"text":"₦200,500"}' },
    { event: "done", data: '{"ok":true}' },
  ]);
});

test("accepts CR-only delimiters and multiline data", async () => {
  assert.deepEqual(
    await collect(responseFromChunks(["event: sample\rdata: a\rdata:  b\r\r"])),
    [{ event: "sample", data: "a\n b" }],
  );
});

test("EOF never commits an unfinished done frame", async () => {
  const events = await collect(
    responseFromChunks([
      'event: delta\ndata: {"text":"partial"}\n\nevent: done\ndata: {"ok":true}\n',
    ]),
  );
  assert.equal(events.length, 1);
  assert.equal(events[0].event, "delta");
});

test("stopping consumption cancels the upstream reader", async () => {
  let cancelled = false;
  const response = new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode("event: done\ndata: {}\n\n"),
        );
      },
      cancel() {
        cancelled = true;
      },
    }),
  );
  for await (const event of readSseEvents(response)) {
    assert.equal(event.event, "done");
    break;
  }
  assert.equal(cancelled, true);
});
