"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { readSseEvents } from "@/lib/ai/sse";

export type SourceItem = {
  site: string;
  title: string;
  url: string;
  path: string;
};
export type CtaItem = { label: string; url: string; description: string };
export type MessageRole = "assistant" | "user";
export type AnswerState =
  "streaming" | "complete" | "partial" | "error" | "stopped";
export type ChatMessage = {
  id: number;
  role: MessageRole;
  content: string;
  state?: AnswerState;
  sources?: SourceItem[];
  cta?: CtaItem | null;
  feedbackToken?: string;
};
export type StreamStatus = "retrieving" | "generating" | null;

type OctalveSmartContextValue = {
  isOpen: boolean;
  openChat: (prompt?: string) => void;
  closeChat: () => void;
  startNewChat: () => void;
  sendMessage: (rawText?: string) => Promise<void>;
  retryLast: () => Promise<void>;
  stopGenerating: () => void;
  chatInput: string;
  setChatInput: (value: string) => void;
  messages: ChatMessage[];
  suggestions: string[];
  isLoading: boolean;
  streamStatus: StreamStatus;
  hasUnread: boolean;
};

const DEFAULT_PROMPTS = [
  "Which Octalve service fits my business?",
  "Tell me about Octalve's website packages",
  "I need help with an Octalve service",
];
const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 1,
    role: "assistant",
    content:
      "Hello! I'm Octalve Smart. Ask about our services, find the right solution for your business, or get help with an existing service.",
    state: "complete",
  },
];
const STORAGE_KEY = "octalve-smart.session.v1";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_MESSAGES = 60;

function saveSession(messages: ChatMessage[]) {
  try {
    if (messages.length <= 1) sessionStorage.removeItem(STORAGE_KEY);
    else
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          savedAt: Date.now(),
          messages: messages.slice(-MAX_MESSAGES).map((m) => ({
            ...m,
            content: m.content.slice(0, 24000),
            state: m.state === "streaming" ? "partial" : m.state,
          })),
        }),
      );
  } catch {
    /* Private browsing or quota restrictions: in-memory chat still works. */
  }
}

function restoreSession(): ChatMessage[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
    if (
      !saved ||
      typeof saved.savedAt !== "number" ||
      Date.now() - saved.savedAt > SESSION_TTL_MS ||
      !Array.isArray(saved.messages)
    ) {
      sessionStorage.removeItem(STORAGE_KEY);
      return INITIAL_MESSAGES;
    }
    const items = saved.messages
      .filter(
        (m: ChatMessage) =>
          m &&
          Number.isSafeInteger(m.id) &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.content === "string" &&
          (!m.state ||
            ["complete", "partial", "error", "stopped", "streaming"].includes(
              m.state,
            )),
      )
      .slice(-MAX_MESSAGES)
      .map((m: ChatMessage) => ({
        id: m.id,
        role: m.role,
        content: m.content.slice(0, 24000),
        state: m.state === "streaming" ? "partial" : m.state,
        sources: validSources(m.sources),
        cta: validCta(m.cta),
        feedbackToken:
          typeof m.feedbackToken === "string" && m.feedbackToken.length <= 200
            ? m.feedbackToken
            : undefined,
      }));
    return items.length ? items : INITIAL_MESSAGES;
  } catch {
    return INITIAL_MESSAGES;
  }
}

function validSources(value: unknown): SourceItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (s): s is SourceItem =>
        !!s &&
        typeof s === "object" &&
        ["site", "title", "url", "path"].every(
          (key) => typeof s[key] === "string",
        ),
    )
    .slice(0, 4);
}

function validCta(value: unknown): CtaItem | null {
  if (!value || typeof value !== "object") return null;
  const c = value as CtaItem;
  return typeof c.label === "string" &&
    typeof c.url === "string" &&
    typeof c.description === "string"
    ? c
    : null;
}

const OctalveSmartContext = createContext<OctalveSmartContextValue | null>(
  null,
);

export function OctalveSmartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [suggestions, setSuggestions] = useState(DEFAULT_PROMPTS);
  const [isLoading, setIsLoading] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>(null);
  const [hasUnread, setHasUnread] = useState(false);
  const messagesRef = useRef(INITIAL_MESSAGES);
  const openRef = useRef(false);
  const restoredRef = useRef(false);
  const activeRef = useRef<{
    controller: AbortController;
    messageId: number;
  } | null>(null);
  const nextId = useRef(2);
  const saveAt = useRef(0);

  useEffect(() => {
    const persist = () => {
      if (restoredRef.current) saveSession(messagesRef.current);
    };
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("pagehide", persist);
      activeRef.current?.controller.abort();
      activeRef.current = null;
    };
  }, []);

  function updateMessages(value: ChatMessage[], persist = true) {
    messagesRef.current = value;
    setMessages(value);
    if (persist) saveSession(value);
  }
  function restoreOnce() {
    if (restoredRef.current) return;
    restoredRef.current = true;
    const restored = restoreSession();
    nextId.current = Math.max(1, ...restored.map((m) => m.id)) + 1;
    updateMessages(restored, false);
  }
  function openPanel() {
    restoreOnce();
    openRef.current = true;
    setIsOpen(true);
    setHasUnread(false);
  }
  function closeChat() {
    openRef.current = false;
    setIsOpen(false);
  }
  function stopGenerating() {
    const active = activeRef.current;
    if (!active) return;
    // Invalidate the request before abort: late events cannot touch the next turn.
    activeRef.current = null;
    active.controller.abort();
    updateMessages(
      messagesRef.current.map((m) =>
        m.id === active.messageId ? { ...m, state: "stopped", cta: null } : m,
      ),
    );
    setIsLoading(false);
    setStreamStatus(null);
  }
  function startNewChat() {
    stopGenerating();
    restoredRef.current = true;
    updateMessages(INITIAL_MESSAGES);
    setSuggestions(DEFAULT_PROMPTS);
    setChatInput("");
    openPanel();
  }

  async function runTurn(history: ChatMessage[]) {
    if (activeRef.current) return;
    const messageId = nextId.current++;
    const controller = new AbortController();
    const active = { controller, messageId };
    activeRef.current = active;
    const current = () => activeRef.current === active;
    const patch = (patchValue: Partial<ChatMessage>, persist = false) => {
      if (current())
        updateMessages(
          messagesRef.current.map((m) =>
            m.id === messageId ? { ...m, ...patchValue } : m,
          ),
          persist,
        );
    };
    updateMessages([
      ...history.slice(-(MAX_MESSAGES - 1)),
      { id: messageId, role: "assistant", content: "", state: "streaming" },
    ]);
    setIsLoading(true);
    setStreamStatus("retrieving");
    let text = "";
    let complete = false;
    let failed = false;
    const deadline = window.setTimeout(() => controller.abort(), 75_000);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
        },
        body: JSON.stringify({
          messages: history
            .filter(
              (m) =>
                m.id !== 1 &&
                m.content.trim() &&
                (m.role === "user" || m.state === "complete" || !m.state),
            )
            .slice(-12)
            .map(({ role, content }) => ({ role, content })),
        }),
        signal: controller.signal,
      });
      if (
        !response.ok ||
        !response.headers.get("content-type")?.includes("text/event-stream")
      )
        throw new Error("Unable to start stream");
      for await (const frame of readSseEvents(response)) {
        if (!current()) return;
        const data = JSON.parse(frame.data);
        if (frame.event === "status") {
          if (data.phase === "generating" || data.phase === "retrieving")
            setStreamStatus(data.phase);
        } else if (frame.event === "meta") {
          patch({
            sources: validSources(data.sources),
            cta: validCta(data.cta),
          });
          if (Array.isArray(data.prompts)) {
            const prompts = data.prompts
              .filter(
                (p: unknown): p is string =>
                  typeof p === "string" && p.length > 0 && p.length <= 180,
              )
              .slice(0, 4);
            if (prompts.length) setSuggestions(prompts);
          }
        } else if (frame.event === "delta" && typeof data.text === "string") {
          text += data.text;
          const persist = Date.now() - saveAt.current > 1000;
          if (persist) saveAt.current = Date.now();
          patch({ content: text }, persist);
        } else if (frame.event === "error") {
          failed = true;
        } else if (frame.event === "done") {
          complete = data.ok === true && !failed && !!text.trim();
          if (
            complete &&
            typeof data.feedbackToken === "string" &&
            data.feedbackToken.length <= 200
          )
            patch({ feedbackToken: data.feedbackToken });
          break;
        }
      }
    } catch {
      /* Preserve partial text and offer retry below. */
    } finally {
      window.clearTimeout(deadline);
      if (current()) {
        patch(
          {
            state: complete ? "complete" : text.trim() ? "partial" : "error",
            ...(complete ? {} : { cta: null }),
          },
          true,
        );
        activeRef.current = null;
        setIsLoading(false);
        setStreamStatus(null);
        if (!openRef.current) setHasUnread(true);
      }
    }
  }

  async function sendMessage(rawText?: string) {
    restoreOnce();
    const content = (rawText ?? chatInput).trim().slice(0, 3000);
    if (!content || activeRef.current) return;
    setChatInput("");
    await runTurn([
      ...messagesRef.current,
      { id: nextId.current++, role: "user", content },
    ]);
  }

  async function retryLast() {
    if (activeRef.current) return;
    const history = messagesRef.current;
    const last = history.at(-1);
    if (
      last?.role !== "assistant" ||
      last.id === 1 ||
      !history.some((m) => m.role === "user")
    )
      return;
    await runTurn(history.slice(0, -1));
  }

  function openChat(prompt?: string) {
    openPanel();
    const content = prompt?.trim();
    if (!content) return;
    if (activeRef.current) {
      setChatInput(content.slice(0, 3000)); // Preserve active answer; draft next question instead.
    } else {
      void sendMessage(content);
    }
  }

  return (
    <OctalveSmartContext.Provider
      value={{
        isOpen,
        openChat,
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
        hasUnread,
      }}
    >
      {children}
    </OctalveSmartContext.Provider>
  );
}

export function useOctalveSmart() {
  const context = useContext(OctalveSmartContext);
  if (!context)
    throw new Error("useOctalveSmart must be used within OctalveSmartProvider");
  return context;
}
