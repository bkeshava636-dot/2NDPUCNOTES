import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  Bot,
  ExternalLink,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { SafeMarkdown } from "./safe-markdown";
import { useAppMode } from "@/lib/app-mode-context";

const rawApiUrl = (import.meta.env.VITE_API_URL as string | undefined) || "";
const API_URL = rawApiUrl ? rawApiUrl.replace(/\/+$/, "") : "";

interface QuickReply {
  label: string;
  value: string;
}

interface ActionCardData {
  type: "item" | "category" | "link" | "guide" | "list";
  title: string;
  subtitle?: string;
  badge?: string;
  targetUrl: string;
  external?: boolean;
  buttonText: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actionCard?: ActionCardData;
  quickReplies?: QuickReply[];
  isError?: boolean;
}

const STARTER_QUICK_REPLIES: QuickReply[] = [
  { label: "2nd PUC Physics Notes", value: "Show 2nd PUC Physics notes" },
  { label: "KCET PYQs", value: "Find KCET previous year question papers" },
  { label: "KCET Counselling Steps", value: "Explain KEA KCET counselling steps" },
  { label: "Latest KSEAB Updates", value: "What are the latest KSEAB 2nd PUC updates?" },
];

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm the **2PUC & KCET Arena** assistant. Ask me to find 2nd PUC subjects, KCET PYQs, KEA counselling steps, or the latest KSEAB circulars.",
  quickReplies: STARTER_QUICK_REPLIES,
};

function isExcludedRoute(pathname: string): boolean {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register")
  );
}

function ActionCard({
  card,
  onNavigate,
}: {
  card: ActionCardData;
  onNavigate: () => void;
}) {
  const isExternal =
    card.external ||
    card.targetUrl.startsWith("http://") ||
    card.targetUrl.startsWith("https://");

  return (
    <div className="mt-2.5 rounded-xl border border-border bg-card p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {card.badge && (
            <span className="inline-block mb-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
              {card.badge}
            </span>
          )}
          <p className="text-xs font-semibold text-foreground leading-snug">
            {card.title}
          </p>
          {card.subtitle && (
            <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
              {card.subtitle}
            </p>
          )}
        </div>
      </div>
      <div className="mt-2.5">
        {isExternal ? (
          <a
            href={card.targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity min-h-[36px]"
          >
            <span>{card.buttonText}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        ) : (
          <Link
            href={card.targetUrl}
            onClick={onNavigate}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity min-h-[36px]"
          >
            <span>{card.buttonText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function AiAssistantWidget() {
  const [location] = useLocation();
  const { mode, setModeInstant } = useAppMode();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    INITIAL_ASSISTANT_MESSAGE,
  ]);
  const [contextState, setContextState] = useState<Record<string, unknown>>({});
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const timer = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(timer);
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const timer = setTimeout(() => launcherRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  if (isExcludedRoute(location)) {
    return null;
  }

  const handleReset = () => {
    requestIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
    setContextState({});
    setInput("");
  };

  const handleActionNavigate = (card: ActionCardData) => {
    const isPucTarget =
      card.badge === "2nd PUC" ||
      card.targetUrl === "/" ||
      card.targetUrl.startsWith("/subject/") ||
      card.targetUrl.startsWith("/card/");
    if (isPucTarget && mode !== "puc") {
      setModeInstant("puc");
    } else if (
      (card.badge === "KCET" || card.targetUrl.startsWith("/kcet")) &&
      mode !== "kcet"
    ) {
      setModeInstant("kcet");
    }
    setIsOpen(false);
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const myReqId = ++requestIdRef.current;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 15_000);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const historyForRequest = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 4000),
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/ai/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyForRequest,
          contextState,
        }),
      });

      if (!res.ok) {
        const errPayload = await res.json().catch(() => null);
        const errMsg =
          errPayload && typeof errPayload.error === "string"
            ? errPayload.error
            : res.status === 429
              ? "Too many messages right now. Please wait a minute and try again."
              : "Could not reach the assistant right now. Please try again.";
        throw new Error(errMsg);
      }

      const data = (await res.json()) as {
        reply: string;
        actionCard?: ActionCardData;
        quickReplies?: QuickReply[];
        updatedContextState?: Record<string, unknown>;
      };

      if (requestIdRef.current !== myReqId) return;

      if (data.updatedContextState) {
        setContextState(data.updatedContextState);
      }

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        actionCard: data.actionCard,
        quickReplies: data.quickReplies,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      if (requestIdRef.current !== myReqId) return;
      const isAbort = err instanceof DOMException && err.name === "AbortError";
      const errorText = isAbort
        ? "Request timed out. Please try again."
        : err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: errorText,
          isError: true,
          quickReplies: STARTER_QUICK_REPLIES,
        },
      ]);
    } finally {
      clearTimeout(timeoutId);
      if (requestIdRef.current === myReqId) {
        setIsLoading(false);
        setTimeout(() => {
          if (
            isOpen &&
            (document.activeElement === document.body ||
              document.activeElement === null)
          ) {
            inputRef.current?.focus();
          }
        }, 20);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {!isOpen && (
        <div className="fixed bottom-[calc(7.25rem+env(safe-area-inset-bottom,0px))] right-3 sm:right-4 md:bottom-20 md:right-6 z-30">
          <button
            ref={launcherRef}
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open Study Assistant"
            data-testid="ai-assistant-fab"
            className="flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg hover:opacity-95 active:scale-95 transition-all min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Ask AI</span>
          </button>
        </div>
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="2PUC & KCET AI Assistant"
          data-testid="ai-assistant-modal"
          className="fixed inset-x-3 bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:inset-x-auto sm:right-4 md:right-6 md:bottom-6 z-50 flex flex-col w-auto sm:w-[390px] max-w-[calc(100vw-1.5rem)] h-[min(560px,calc(100dvh-5rem))] rounded-2xl border border-border bg-background shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-foreground truncate">
                  Study Assistant
                </h2>
                <p className="text-[11px] text-muted-foreground truncate">
                  Live 2nd PUC &amp; KCET guide
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Reset chat"
                aria-label="Reset chat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close chat"
                aria-label="Close chat"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-background">
            {messages.map((msg, idx) => {
              const isLatestAssistant =
                msg.role === "assistant" && idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm text-[13.5px]"
                        : msg.isError
                          ? "bg-destructive/10 border border-destructive/30 text-foreground rounded-bl-sm"
                          : "bg-muted/70 border border-border/70 text-foreground rounded-bl-sm"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="leading-relaxed whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    ) : (
                      <SafeMarkdown content={msg.content} />
                    )}

                    {msg.actionCard && (
                      <ActionCard
                        card={msg.actionCard}
                        onNavigate={() => handleActionNavigate(msg.actionCard!)}
                      />
                    )}
                  </div>

                  {isLatestAssistant &&
                    msg.quickReplies &&
                    msg.quickReplies.length > 0 &&
                    !isLoading && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                        {msg.quickReplies.map((qr) => (
                          <button
                            key={qr.value}
                            type="button"
                            onClick={() => void sendMessage(qr.value)}
                            className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors min-h-[32px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          >
                            {qr.label}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border/70 bg-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span>Searching live materials...</span>
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-card px-3 py-2.5 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about notes, KCET PYQs, counselling..."
              maxLength={2000}
              disabled={isLoading}
              aria-label="Message input"
              className="flex-1 min-w-0 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60 min-h-[40px]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-45 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
