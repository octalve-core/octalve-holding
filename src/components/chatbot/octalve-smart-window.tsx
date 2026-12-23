"use client";

import { SmartFeedback } from "./smart-feedback";
import { SmartHandoff } from "./smart-handoff";

import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { Minus, Maximize2, Minimize2, Headset, RotateCcw } from "lucide-react";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  type ChatMessage,
  type SourceItem,
  useOctalveSmart,
} from "./octalve-smart-provider";

const UI_COLORS = {
  blue: "#0064E0",
  pageBg: "#0B0D10",
  panel: "#11151B",
  response: "#22262D",
  text: "#F4F7FB",
  muted: "#AEB7C3",
  border: "#2B323C",
};
const CONTROL =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#D1D8E2] hover:bg-[#292F38] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80B8FF]";
const CANONICAL_HEADINGS = [
  "What this usually means",
  "How Octalve can help",
  "What result to expect",
  "Recommended next step",
] as const;

type ParsedSection = {
  heading: string | null;
  body: string;
};

type NavigateHandler = (href: string) => void;

function SendIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 5V19M12 5L6 11M12 5L18 11"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="9"
        y="9"
        width="10"
        height="10"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M15 9V7C15 5.89543 14.1046 5 13 5H7C5.89543 5 5 5.89543 5 7V13C5 14.1046 5.89543 15 7 15H9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 16V5M12 5L8 9M12 5L16 9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 13V17C5 18.1046 5.89543 19 7 19H17C18.1046 19 19 18.1046 19 17V13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 4V14M12 14L8 10M12 14L16 10"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 17V18C5 19.1046 5.89543 20 7 20H17C18.1046 20 19 19.1046 19 18V17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function normalizeHeading(block: string) {
  const cleaned = block
    .replace(/^\*\*/, "")
    .replace(/\*\*$/, "")
    .replace(/:$/, "")
    .trim();

  const canonical = CANONICAL_HEADINGS.find(
    (heading) => heading.toLowerCase() === cleaned.toLowerCase(),
  );

  return canonical ?? null;
}

function parseAssistantSections(content: string): ParsedSection[] {
  const blocks = content
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return [{ heading: null, body: content.trim() }];
  }

  const sections: ParsedSection[] = [];
  let current: ParsedSection = { heading: null, body: "" };

  function pushCurrent() {
    if (current.heading || current.body.trim()) {
      sections.push({
        heading: current.heading,
        body: current.body.trim(),
      });
    }
  }

  for (const block of blocks) {
    const heading = normalizeHeading(block);

    if (heading) {
      pushCurrent();
      current = { heading, body: "" };
      continue;
    }

    if (!current.body) {
      current.body = block;
    } else {
      current.body = `${current.body}\n\n${block}`;
    }
  }

  pushCurrent();

  return sections.length > 0
    ? sections
    : [{ heading: null, body: content.trim() }];
}

function toReadablePath(path: string) {
  if (!path || path === "/") return "Home";

  return path
    .replace(/^\/+/, "")
    .split("/")
    .filter(Boolean)
    .map((part) =>
      part
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase()),
    )
    .join(" / ");
}

function sourceLabel(source: SourceItem) {
  const pageLabel = source.title?.trim() || toReadablePath(source.path);
  return `${source.site} — ${pageLabel}`;
}

function sanitizeHref(rawHref: string) {
  const value = rawHref.trim();
  if (!value || value.includes("\\") || value.startsWith("//")) return null;
  try {
    const url = new URL(value, "https://octalve.com");
    if (url.protocol !== "https:" || url.username || url.password || url.port)
      return null;
    const host = url.hostname.toLowerCase();
    if (
      !["octalve.com", "octalve.cloud"].some(
        (domain) => host === domain || host.endsWith("." + domain),
      )
    )
      return null;
    if (value.startsWith("/")) return url.pathname + url.search + url.hash;
    return url.toString();
  } catch {
    return null;
  }
}

function normalizePdfText(text: string) {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[•●▪◦]/g, "-")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\t/g, "  ")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\x20-\x7E\n]/g, "");
}

function escapePdfText(text: string) {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function splitLongPdfWord(word: string, maxChars: number) {
  const parts: string[] = [];

  for (let index = 0; index < word.length; index += maxChars) {
    parts.push(word.slice(index, index + maxChars));
  }

  return parts;
}

function wrapPdfText(text: string, maxChars: number) {
  const inputLines = normalizePdfText(text).split("\n");
  const wrapped: string[] = [];

  for (const rawLine of inputLines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      wrapped.push("");
      continue;
    }

    const words = line.split(/\s+/);
    let currentLine = "";

    for (const word of words) {
      if (!currentLine) {
        if (word.length <= maxChars) {
          currentLine = word;
        } else {
          const parts = splitLongPdfWord(word, maxChars);
          wrapped.push(...parts.slice(0, -1));
          currentLine = parts[parts.length - 1] ?? "";
        }
        continue;
      }

      const nextCandidate = `${currentLine} ${word}`;

      if (nextCandidate.length <= maxChars) {
        currentLine = nextCandidate;
        continue;
      }

      wrapped.push(currentLine);

      if (word.length <= maxChars) {
        currentLine = word;
      } else {
        const parts = splitLongPdfWord(word, maxChars);
        wrapped.push(...parts.slice(0, -1));
        currentLine = parts[parts.length - 1] ?? "";
      }
    }

    wrapped.push(currentLine);
  }

  return wrapped.length > 0 ? wrapped : [""];
}

function chunkPdfLines(lines: string[], pageSize: number) {
  const pages: string[][] = [];

  for (let index = 0; index < lines.length; index += pageSize) {
    pages.push(lines.slice(index, index + pageSize));
  }

  return pages.length > 0 ? pages : [[""]];
}

function createPdfStream(lines: string[]) {
  const streamLines = ["BT", "/F1 12 Tf", "40 800 Td", "14 TL"];

  lines.forEach((line, index) => {
    streamLines.push(`(${escapePdfText(line)}) Tj`);

    if (index < lines.length - 1) {
      streamLines.push("T*");
    }
  });

  streamLines.push("ET");

  return streamLines.join("\n");
}

function buildPdfBlob(content: string) {
  const header = [
    "Octalve Smart Response",
    `Generated: ${new Date().toLocaleString()}`,
    "",
  ];

  const bodyLines = wrapPdfText(content, 88);
  const allLines = [...header, ...bodyLines];
  const pages = chunkPdfLines(allLines, 48);

  const objects: string[] = [];
  const pageObjectNumbers: number[] = [];
  const contentObjectNumbers: number[] = [];

  let nextObjectNumber = 4;

  for (let index = 0; index < pages.length; index += 1) {
    pageObjectNumbers.push(nextObjectNumber);
    nextObjectNumber += 1;

    contentObjectNumbers.push(nextObjectNumber);
    nextObjectNumber += 1;
  }

  objects[1] = `1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
`;

  objects[2] = `2 0 obj
<< /Type /Pages /Count ${pages.length} /Kids [${pageObjectNumbers
    .map((pageNumber) => `${pageNumber} 0 R`)
    .join(" ")}] >>
endobj
`;

  objects[3] = `3 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
`;

  pages.forEach((pageLines, index) => {
    const pageObjectNumber = pageObjectNumbers[index];
    const contentObjectNumber = contentObjectNumbers[index];
    const stream = createPdfStream(pageLines);

    objects[pageObjectNumber] = `${pageObjectNumber} 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjectNumber} 0 R >>
endobj
`;

    objects[contentObjectNumber] = `${contentObjectNumber} 0 obj
<< /Length ${stream.length} >>
stream
${stream}
endstream
endobj
`;
  });

  const maxObjectNumber = nextObjectNumber - 1;
  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];

  offsets[0] = 0;

  for (
    let objectNumber = 1;
    objectNumber <= maxObjectNumber;
    objectNumber += 1
  ) {
    offsets[objectNumber] = pdf.length;
    pdf += objects[objectNumber];
  }

  const xrefStart = pdf.length;

  pdf += `xref
0 ${maxObjectNumber + 1}
`;
  pdf += "0000000000 65535 f \n";

  for (
    let objectNumber = 1;
    objectNumber <= maxObjectNumber;
    objectNumber += 1
  ) {
    pdf += `${String(offsets[objectNumber]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer
<< /Size ${maxObjectNumber + 1} /Root 1 0 R >>
startxref
${xrefStart}
%%EOF`;

  return new Blob([pdf], { type: "application/pdf" });
}

function createPdfFileName(prefix: string) {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  return `${prefix}-${stamp}.pdf`;
}

function renderInlineMarkdown(
  text: string,
  keyPrefix: string,
  onNavigate?: NavigateHandler,
) {
  const nodes: ReactNode[] = [];
  const regex = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={`${keyPrefix}-text-${lastIndex}`}>
          {text.slice(lastIndex, match.index)}
        </span>,
      );
    }

    if (match[2] && match[3]) {
      const label = match[2];
      const href = sanitizeHref(match[3]);

      if (href) {
        nodes.push(
          <a
            key={`${keyPrefix}-link-${match.index}`}
            href={href}
            onClick={(event) => {
              if (!onNavigate) return;
              event.preventDefault();
              onNavigate(href);
            }}
            className="font-medium underline-offset-4 transition"
            style={{ color: "#80B8FF", textDecoration: "underline" }}
          >
            {label}
          </a>,
        );
      } else {
        nodes.push(
          <span
            key={`${keyPrefix}-label-${match.index}`}
            className="font-medium"
          >
            {label}
          </span>,
        );
      }
    } else if (match[4]) {
      nodes.push(
        <strong
          key={`${keyPrefix}-strong-${match.index}`}
          className="font-semibold text-[#F4F7FB]"
        >
          {match[4]}
        </strong>,
      );
    } else if (match[5]) {
      nodes.push(
        <em key={`${keyPrefix}-italic-${match.index}`} className="italic">
          {match[5]}
        </em>,
      );
    }

    lastIndex = regex.lastIndex;
    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(
      <span key={`${keyPrefix}-tail-${lastIndex}`}>
        {text.slice(lastIndex)}
      </span>,
    );
  }

  return nodes;
}

function renderParagraph(
  paragraph: string,
  key: string,
  onNavigate?: NavigateHandler,
) {
  const lines = paragraph.split("\n");

  return (
    <p
      key={key}
      className="whitespace-pre-wrap break-words text-sm leading-6 text-[#F4F7FB] [overflow-wrap:anywhere] "
    >
      {lines.map((line, index) => (
        <Fragment key={`${key}-line-${index}`}>
          {renderInlineMarkdown(line, `${key}-inline-${index}`, onNavigate)}
          {index < lines.length - 1 ? <br /> : null}
        </Fragment>
      ))}
    </p>
  );
}

function renderBody(body: string, onNavigate?: NavigateHandler) {
  type Block =
    | { kind: "paragraph"; lines: string[] }
    | { kind: "heading"; text: string }
    | {
        kind: "ordered" | "bullet";
        items: { text: string; indent: number; number?: number }[];
      };
  const blocks: Block[] = [];
  let separated = true;
  for (const line of body.split("\n")) {
    if (!line.trim()) {
      separated = true;
      continue;
    }
    const heading = /^\s*#{1,6}\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push({ kind: "heading", text: heading[1].replace(/\s+#+$/, "") });
      separated = true;
      continue;
    }
    const previous = separated ? undefined : blocks.at(-1);
    const item = /^(\s*)([-*+•]|\d+[.)])\s+(.+)$/.exec(line);
    if (item) {
      const kind = /^\d/.test(item[2]) ? "ordered" : "bullet";
      const entry = {
        text: item[3],
        indent: Math.min(
          2,
          Math.floor(item[1].replace(/\t/g, "    ").length / 2),
        ),
        number: kind === "ordered" ? Number.parseInt(item[2], 10) : undefined,
      };
      if (previous?.kind === kind) previous.items.push(entry);
      else blocks.push({ kind, items: [entry] });
    } else {
      if (previous?.kind === "paragraph") previous.lines.push(line);
      else blocks.push({ kind: "paragraph", lines: [line] });
    }
    separated = false;
  }

  return (
    <div className="space-y-3">
      {blocks.map((block, index) => {
        if (block.kind === "heading")
          return (
            <h3
              key={index}
              className="break-words text-base font-semibold leading-6 text-white [overflow-wrap:anywhere]"
            >
              {renderInlineMarkdown(block.text, `heading-${index}`, onNavigate)}
            </h3>
          );
        if (block.kind === "paragraph")
          return renderParagraph(
            block.lines.join("\n"),
            `paragraph-${index}`,
            onNavigate,
          );
        const List = block.kind === "ordered" ? "ol" : "ul";
        return (
          <List
            key={index}
            start={
              block.kind === "ordered" ? block.items[0]?.number : undefined
            }
            className={`${block.kind === "ordered" ? "list-decimal" : "list-disc"} space-y-1 break-words pl-5 text-sm leading-6 text-[#F4F7FB] [overflow-wrap:anywhere]`}
          >
            {block.items.map((item, i) => (
              <li key={i} style={{ marginLeft: item.indent * 12 }}>
                {renderInlineMarkdown(
                  item.text,
                  `li-${index}-${i}`,
                  onNavigate,
                )}
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

function MessageActions({
  content,
  align = "left",
  allowShare = false,
  allowDownload = false,
  pdfFilePrefix = "octalve-smart-response",
}: {
  content: string;
  align?: "left" | "right";
  allowShare?: boolean;
  allowDownload?: boolean;
  pdfFilePrefix?: string;
}) {
  const [notice, setNotice] = useState("");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function showNotice(text: string) {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    setNotice(text);

    timeoutRef.current = window.setTimeout(() => {
      setNotice("");
    }, 1800);
  }

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = content;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      showNotice("Copied to clipboard");
    } catch {
      showNotice("Copy failed");
    }
  }

  async function handleShare() {
    try {
      if (navigator.share) {
        await navigator.share({ text: content });
        showNotice("Shared");
        return;
      }

      await handleCopy();
    } catch {
      // user cancelled share sheet or share failed
    }
  }

  function handleDownloadPdf() {
    try {
      const blob = buildPdfBlob(content);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = objectUrl;
      anchor.download = createPdfFileName(pdfFilePrefix);
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);

      showNotice("PDF downloaded");
    } catch {
      showNotice("PDF download failed");
    }
  }

  return (
    <div
      className={`mt-2 flex items-center gap-2 ${
        align === "right" ? "justify-end pr-1" : "pl-1"
      }`}
    >
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#AEB7C3] transition hover:bg-[#292F38] focus-visible:outline-2 focus-visible:outline-[#80B8FF]"
        aria-label="Copy message"
        title="Copy message"
      >
        <CopyIcon />
      </button>

      {allowShare ? (
        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#AEB7C3] transition hover:bg-[#292F38] focus-visible:outline-2 focus-visible:outline-[#80B8FF]"
          aria-label="Share response"
          title="Share response"
        >
          <ShareIcon />
        </button>
      ) : null}

      {allowDownload ? (
        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#AEB7C3] transition hover:bg-[#292F38] focus-visible:outline-2 focus-visible:outline-[#80B8FF]"
          aria-label="Download response as PDF"
          title="Download response as PDF"
        >
          <DownloadIcon />
        </button>
      ) : null}

      <span
        aria-live="polite"
        className={`min-h-[20px] text-[11px] font-medium text-[#AEB7C3] transition-opacity duration-200 sm:text-xs ${
          notice ? "opacity-100" : "opacity-0"
        }`}
      >
        {notice}
      </span>
    </div>
  );
}

function AssistantBubble({
  message,
  onNavigate,
  canRetry,
  retry,
}: {
  message: ChatMessage;
  onNavigate: NavigateHandler;
  canRetry: boolean;
  retry: () => void;
}) {
  const sections = useMemo(
    () => parseAssistantSections(message.content),
    [message.content],
  );
  const interrupted =
    message.state && ["partial", "error", "stopped"].includes(message.state);
  return (
    <div className="min-w-0 max-w-[94%]">
      {message.content && (
        <div
          className="rounded-2xl rounded-tl-sm px-3.5 py-3"
          style={{ backgroundColor: UI_COLORS.response }}
        >
          <div className="space-y-3 break-words [overflow-wrap:anywhere]">
            {sections.map((section, index) => (
              <div key={index} className="space-y-2">
                {section.heading && (
                  <p className="text-sm font-semibold text-[#F4F7FB]">
                    {section.heading}
                  </p>
                )}
                {renderBody(section.body, onNavigate)}
              </div>
            ))}
          </div>
        </div>
      )}
      {interrupted && (
        <div
          className="mt-2 rounded-lg border border-[#584B33] bg-[#241F19] px-3 py-2 text-xs leading-5 text-[#FAD99C]"
          role="status"
        >
          {message.state === "stopped"
            ? "Response stopped."
            : message.content
              ? "Response interrupted. The text above is incomplete."
              : "Octalve Smart couldn't finish the response."}
          {canRetry && (
            <button
              type="button"
              onClick={retry}
              className="mt-1 flex items-center gap-1.5 rounded text-sm font-semibold text-[#80B8FF] hover:underline focus-visible:outline-2"
            >
              <RotateCcw size={14} /> Retry response
            </button>
          )}
        </div>
      )}
      {message.state === "complete" &&
        message.sources &&
        message.sources.some((s) => sanitizeHref(s.url)) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <p className="w-full text-[11px] text-[#AEB7C3]">Related sources</p>
            {message.sources
              .filter((s) => sanitizeHref(s.url))
              .map((source, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => onNavigate(source.url)}
                  title={source.url}
                  className="max-w-full truncate rounded-lg border border-[#343C48] px-2.5 py-1.5 text-left text-xs text-[#AEB7C3] hover:text-white focus-visible:outline-2"
                >
                  {sourceLabel(source)}
                </button>
              ))}
          </div>
        )}
      {message.state === "complete" &&
        message.cta &&
        sanitizeHref(message.cta.url) && (
          <div className="mt-2 rounded-xl border border-[#343C48] bg-[#11151B] p-3">
            <p className="text-xs leading-5 text-[#D1D8E2]">
              {message.cta.description}
            </p>
            <button
              type="button"
              onClick={() => onNavigate(message.cta!.url)}
              className="mt-2 rounded-lg bg-[#0064E0] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0759BD] focus-visible:outline-2"
            >
              {message.cta.label}
            </button>
          </div>
        )}
      {message.state === "complete" && message.feedbackToken && (
        <SmartFeedback token={message.feedbackToken} />
      )}
      {!!message.content &&
        message.id !== 1 &&
        message.state !== "streaming" && (
          <MessageActions
            content={message.content}
            align="left"
            allowShare
            allowDownload
          />
        )}
    </div>
  );
}

function UserBubble({ message }: { message: ChatMessage }) {
  return (
    <div className="min-w-0 max-w-[88%]">
      <div
        className="rounded-2xl rounded-tr-sm px-3.5 py-3 text-white"
        style={{ backgroundColor: UI_COLORS.blue }}
      >
        <p className="whitespace-pre-wrap break-words text-sm leading-6 [overflow-wrap:anywhere]">
          {message.content}
        </p>
      </div>
      <MessageActions content={message.content} align="right" />
    </div>
  );
}

export default function OctalveSmartWindow() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    isOpen,
    closeChat,
    startNewChat,
    sendMessage,
    retryLast,
    stopGenerating,
    chatInput,
    setChatInput,
    messages,
    suggestions,
    isLoading,
    streamStatus,
  } = useOctalveSmart();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottom = useRef(true);
  const [expanded, setExpanded] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [viewport, setViewport] = useState<{
    height: number;
    bottom: number;
  } | null>(null);
  const hasUser = messages.some((m) => m.role === "user");

  // A non-modal panel: focus the minimise control, not the input (avoid opening the mobile keyboard).
  useLayoutEffect(() => {
    if (!isOpen) return;
    const trigger = document.activeElement;
    const panel = panelRef.current;
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      if (
        trigger instanceof HTMLElement &&
        trigger.isConnected &&
        (document.activeElement === document.body ||
          panel?.contains(document.activeElement))
      ) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const visual = window.visualViewport;
    if (!visual) return;
    const update = () =>
      setViewport({
        height: visual.height,
        bottom: Math.max(
          0,
          window.innerHeight - visual.height - visual.offsetTop,
        ),
      });
    update();
    visual.addEventListener("resize", update);
    visual.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      visual.removeEventListener("resize", update);
      visual.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen || !scrollRef.current || !stickToBottom.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [isOpen, messages, streamStatus, isLoading, expanded, viewport, pathname]);

  useLayoutEffect(() => {
    const input = textareaRef.current;
    if (!input || !isOpen) return;
    input.style.height = "0px";
    input.style.height = Math.min(96, Math.max(26, input.scrollHeight)) + "px";
  }, [chatInput, isOpen]);

  function navigateToHref(rawHref: string) {
    const href = sanitizeHref(rawHref);
    if (!href) return;
    const target = new URL(href, window.location.origin);
    // Canonical website links also use client routing on preview and www.
    if (
      href.startsWith("/") ||
      target.origin === window.location.origin ||
      ["octalve.com", "www.octalve.com"].includes(target.hostname)
    ) {
      router.push(target.pathname + target.search + target.hash);
    } else {
      window.location.assign(target.toString());
    }
  }

  function submit(prompt?: string) {
    stickToBottom.current = true;
    void sendMessage(prompt);
  }

  function minimise() {
    setExpanded(false);
    setConfirmReset(false);
    closeChat();
    requestAnimationFrame(() =>
      document
        .getElementById("octalve-smart-launcher")
        ?.focus({ preventScroll: true }),
    );
  }

  if (!isOpen) return null;
  return createPortal(
    <aside
      ref={panelRef}
      id="octalve-smart-panel"
      role="dialog"
      aria-labelledby="octalve-smart-title"
      aria-modal="false"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.stopPropagation();
          minimise();
        }
      }}
      className={`fixed z-[85] flex w-[min(420px,calc(100vw-24px))] min-h-0 flex-col overflow-hidden rounded-2xl border shadow-[0_18px_64px_rgba(0,0,0,0.5)] text-[#F4F7FB] ${expanded ? "sm:w-[min(720px,calc(100vw-48px))]" : "sm:w-[420px]"}`}
      style={
        {
          background: UI_COLORS.pageBg,
          borderColor: UI_COLORS.border,
          colorScheme: "dark",
          width: expanded ? undefined : "min(420px, calc(100vw - 24px))",
          right: "max(12px, env(safe-area-inset-right))",
          bottom: `calc(${viewport?.bottom ?? 0}px + max(12px, env(safe-area-inset-bottom)))`,
          height: expanded
            ? "min(840px, calc(var(--smart-viewport) - 24px))"
            : "min(680px, calc(var(--smart-viewport) * 0.85), calc(var(--smart-viewport) - 24px))",
          "--smart-viewport": viewport ? viewport.height + "px" : "100dvh",
          maxWidth: "calc(100vw - 24px)",
        } as React.CSSProperties
      }
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-[#2B323C] bg-[#11151B] px-3 py-2.5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0064E0]">
          <Headset size={21} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id="octalve-smart-title"
            className="truncate text-base font-semibold leading-6 text-white"
          >
            Octalve Smart
          </h2>
          <p className="truncate text-xs text-[#AEB7C3]">
            AI Customer Assistant
          </p>
        </div>
        <button
          type="button"
          aria-label="Start new chat"
          title="Start new chat"
          className={CONTROL}
          onClick={() => (hasUser ? setConfirmReset(true) : startNewChat())}
        >
          <RotateCcw size={18} />
        </button>
        <button
          type="button"
          aria-label={expanded ? "Restore chat size" : "Expand chat"}
          title={expanded ? "Restore size" : "Expand"}
          className={CONTROL.replace("inline-flex", "hidden sm:inline-flex")}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
        </button>
        <button
          ref={closeRef}
          type="button"
          aria-label="Minimise Octalve Smart"
          title="Minimise"
          className={CONTROL}
          onClick={minimise}
        >
          <Minus size={22} />
        </button>
      </header>
      {confirmReset && (
        <div className="shrink-0 border-b border-[#343C48] bg-[#22262D] p-3 text-sm">
          <p>Start a new chat and clear this tab&apos;s conversation?</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className="rounded-lg bg-[#0064E0] px-3 py-2 text-sm text-white"
              onClick={() => {
                stickToBottom.current = true;
                startNewChat();
                setConfirmReset(false);
                closeRef.current?.focus({ preventScroll: true });
              }}
            >
              Start new
            </button>
            <button
              type="button"
              className="rounded-lg border border-[#59616C] px-3 py-2 text-sm"
              onClick={() => {
                setConfirmReset(false);
                closeRef.current?.focus({ preventScroll: true });
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:thin]"
        onScroll={(event) => {
          const el = event.currentTarget;
          stickToBottom.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 72;
        }}
        role="region"
        aria-label="Chat conversation"
        tabIndex={0}
      >
        <div className="flex flex-col gap-4">
          {messages.map((message, index) => (
            <div
              key={message.id}
              className={`flex min-w-0 ${message.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.role === "user" ? (
                <UserBubble message={message} />
              ) : message.state === "streaming" && !message.content ? (
                <div className="rounded-xl bg-[#22262D] p-3 text-sm text-[#D1D8E2]">
                  {streamStatus === "retrieving"
                    ? "Checking Octalve knowledge…"
                    : "Preparing your answer…"}
                </div>
              ) : (
                <AssistantBubble
                  message={message}
                  onNavigate={navigateToHref}
                  canRetry={!isLoading && index === messages.length - 1}
                  retry={() => {
                    stickToBottom.current = true;
                    void retryLast();
                  }}
                />
              )}
            </div>
          ))}
          {!hasUser && !isLoading && (
            <div className="grid gap-2">
              {suggestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => submit(prompt)}
                  className="rounded-xl border border-[#343C48] bg-[#11151B] px-3 py-2.5 text-left text-sm leading-5 text-[#E3E9F1] hover:border-[#80B8FF] focus-visible:outline-2"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p role="status" className="sr-only">
        {isLoading
          ? streamStatus === "retrieving"
            ? "Checking knowledge"
            : "Generating answer"
          : hasUser
            ? "Response finished. Review conversation."
            : ""}
      </p>
      <div className="shrink-0 border-t border-[#2B323C] bg-[#11151B] px-3 pb-2.5 pt-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="flex items-end gap-2 rounded-xl border border-[#38404C] bg-[#0B0D10] p-2 focus-within:border-[#80B8FF]"
        >
          <textarea
            ref={textareaRef}
            aria-label="Your message"
            rows={1}
            maxLength={3000}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(event) => {
              if (
                event.nativeEvent.isComposing ||
                event.key !== "Enter" ||
                event.shiftKey
              )
                return;
              if (
                window.matchMedia("(max-width: 767px), (pointer: coarse)")
                  .matches
              )
                return;
              event.preventDefault();
              if (!isLoading) submit();
            }}
            placeholder="Ask Octalve Smart…"
            className="min-w-0 flex-1 resize-none bg-transparent px-1 py-1 text-base leading-6 text-white outline-none placeholder:text-[#AEB7C3]"
          />
          {isLoading ? (
            <button
              type="button"
              aria-label="Stop generating"
              title="Stop generating"
              onClick={stopGenerating}
              className={CONTROL}
            >
              <StopIcon />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!chatInput.trim()}
              aria-label="Send chat message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0064E0] text-white hover:bg-[#0759BD] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <SendIcon />
            </button>
          )}
        </form>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] leading-4 text-[#AEB7C3]">
          <span>AI can make mistakes. Avoid sensitive data.</span>
          <button
            type="button"
            className="font-medium text-[#80B8FF] hover:underline focus-visible:outline-2"
            onClick={() => navigateToHref("/contact")}
          >
            Contact support
          </button>
        </div>
        <SmartHandoff />
      </div>
    </aside>,
    document.body,
  );
}
