/** Decode SSE as UTF-8, accepting LF, CRLF and CR even across network chunks.
 * Only dispatch blank-line-terminated events; EOF alone is not completion. */
export type SseEvent = { event: string; data: string };

export async function* readSseEvents(
  response: Response,
): AsyncGenerator<SseEvent> {
  if (!response.body) throw new Error("Missing response stream");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let event = "message";
  let data: string[] = [];
  let reachedEnd = false;
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      let end: number;
      while ((end = buffer.search(/[\r\n]/)) !== -1) {
        if (buffer[end] === "\r" && end === buffer.length - 1 && !done) break;
        const line = buffer.slice(0, end);
        const separatorLength =
          buffer[end] === "\r" && buffer[end + 1] === "\n" ? 2 : 1;
        buffer = buffer.slice(end + separatorLength);
        if (!line) {
          if (data.length) yield { event, data: data.join("\n") };
          event = "message";
          data = [];
        } else if (!line.startsWith(":")) {
          const colon = line.indexOf(":");
          const field = colon < 0 ? line : line.slice(0, colon);
          const value =
            colon < 0 ? "" : line.slice(colon + 1).replace(/^ /, "");
          if (field === "event") event = value;
          else if (field === "data") data.push(value);
        }
      }
      if (buffer.length > 1_000_000 || data.join("\n").length > 1_000_000) {
        throw new Error("Response stream frame too large");
      }
      if (done) {
        reachedEnd = true;
        return;
      }
    }
  } finally {
    if (!reachedEnd) await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
