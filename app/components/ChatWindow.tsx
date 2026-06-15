"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import MessageBubble from "./MessageBubble";
import type { Conversation, Message, ModelId } from "../types";

interface Props {
  conversation: Conversation | null;
  model: ModelId;
  onSendMessage: (content: string, onChunk: (t: string) => void, onDone: (t: string) => void) => Promise<void>;
  onToggleSidebar: () => void;
}

const STARTERS = [
  "Explain a concept I'm curious about",
  "Help me write or improve something",
  "Debug some code I'm stuck on",
  "Brainstorm ideas with me",
];

export default function ChatWindow({ conversation, model, onSendMessage, onToggleSidebar }: Props) {
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new messages or streaming
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages.length, streamingText]);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  }, [input]);

  const send = useCallback(async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || streaming) return;
    setInput("");
    setError(null);
    setStreaming(true);
    setStreamingText("");

    try {
      await onSendMessage(
        content,
        (chunk) => setStreamingText((t) => t + chunk),
        () => setStreamingText(""),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send message");
    } finally {
      setStreaming(false);
      setStreamingText("");
    }
  }, [input, streaming, onSendMessage]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const messages = conversation?.messages ?? [];
  const isEmpty = messages.length === 0 && !streaming;

  // Build display messages: real messages + virtual streaming message
  const streamingMsg: Message | null = streaming && streamingText
    ? { id: "__streaming__", role: "assistant", content: streamingText, timestamp: Date.now() }
    : null;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, height: "100%", overflow: "hidden" }}>
      {/* Top bar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "10px 16px", background: "var(--surface)",
        borderBottom: "1px solid var(--border)", flexShrink: 0,
      }}>
        <button
          onClick={onToggleSidebar}
          style={{ background: "none", border: "none", color: "var(--text-muted)", padding: "4px 6px", borderRadius: 6, display: "flex" }}
          title="Toggle sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {conversation?.title ?? "Freed-Chat"}
        </span>
        <span style={{ fontSize: 11, color: "var(--text-muted)", flexShrink: 0, background: "var(--surface-2)", padding: "3px 8px", borderRadius: 6, border: "1px solid var(--border)" }}>
          {model.split("-").slice(1, 3).join(" ")}
        </span>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: 16 }}>
        {isEmpty ? (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, paddingBottom: 60, textAlign: "center" }}>
            <div>
              <p style={{ fontSize: 28, fontWeight: 800, color: "var(--accent)", fontFamily: "monospace" }}>Freed-Chat</p>
              <p style={{ fontSize: 14, color: "var(--text-muted)", marginTop: 6 }}>Powered by Claude · Start a conversation below</p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 500 }}>
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  style={{
                    fontSize: 13, padding: "8px 14px", borderRadius: 20,
                    background: "var(--surface-2)", color: "var(--text-muted)",
                    border: "1px solid var(--border)", transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => { (e.target as HTMLElement).style.borderColor = "var(--accent)"; (e.target as HTMLElement).style.color = "var(--foreground)"; }}
                  onMouseLeave={(e) => { (e.target as HTMLElement).style.borderColor = "var(--border)"; (e.target as HTMLElement).style.color = "var(--text-muted)"; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {streamingMsg && <MessageBubble message={streamingMsg} isStreaming />}
            {streaming && !streamingText && (
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--accent-bg)", border: "1px solid var(--accent-bg)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "var(--accent)", fontWeight: 700 }}>FC</div>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--text-muted)", animation: `spin 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {error && (
          <div style={{ padding: "10px 14px", borderRadius: 8, background: "rgba(248,81,73,0.1)", border: "1px solid rgba(248,81,73,0.3)", fontSize: 13, color: "var(--red)" }}>
            {error}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "12px 16px 16px", borderTop: "1px solid var(--border)", background: "var(--surface)", flexShrink: 0 }}>
        <div style={{
          display: "flex", gap: 8, alignItems: "flex-end",
          background: "var(--surface-2)", border: "1px solid var(--border)",
          borderRadius: 12, padding: "8px 10px",
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Freed-Chat… (Enter to send, Shift+Enter for newline)"
            rows={1}
            disabled={streaming}
            style={{
              flex: 1, background: "none", border: "none", outline: "none",
              color: "var(--foreground)", fontSize: 14, lineHeight: 1.6,
              minHeight: 24, maxHeight: 160, overflowY: "auto",
            }}
          />
          <button
            onClick={() => send()}
            disabled={!input.trim() || streaming}
            style={{
              flexShrink: 0, width: 34, height: 34, borderRadius: 8,
              background: input.trim() && !streaming ? "var(--accent)" : "var(--surface)",
              border: `1px solid ${input.trim() && !streaming ? "transparent" : "var(--border)"}`,
              color: input.trim() && !streaming ? "#fff" : "var(--text-muted)",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s",
            }}
          >
            {streaming
              ? <div style={{ width: 14, height: 14, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
              : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></svg>
            }
          </button>
        </div>
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 6, textAlign: "center" }}>
          Freed-Chat can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
