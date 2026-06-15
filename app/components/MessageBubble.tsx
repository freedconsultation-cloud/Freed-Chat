"use client";

import { useState } from "react";
import { marked } from "marked";
import type { Message } from "../types";

marked.use({ gfm: true, breaks: true });

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-lang">{lang || "code"}</span>
        <button className="code-block-copy" onClick={copy}>
          {copied ? "✓ Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderContent(content: string, role: "user" | "assistant") {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    const fence = part.match(/^```(\w*)\n?([\s\S]*?)```$/);
    if (fence) {
      return <CodeBlock key={i} lang={fence[1] || ""} code={fence[2].trimEnd()} />;
    }
    const raw = role === "user" ? escapeHtml(part) : part;
    const html = marked.parse(raw) as string;
    return <div key={i} className="md" dangerouslySetInnerHTML={{ __html: html }} />;
  });
}

interface Props {
  message: Message;
  isStreaming?: boolean;
}

function timeStr(ts: number) {
  return new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export default function MessageBubble({ message, isStreaming }: Props) {
  const isUser = message.role === "user";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: isUser ? "row-reverse" : "row",
        gap: 10,
        alignItems: "flex-start",
        animation: "fadeIn 0.15s ease",
        maxWidth: "100%",
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 12,
          fontWeight: 700,
          marginTop: 2,
          background: isUser ? "var(--user-bubble-border)" : "var(--accent-bg)",
          color: isUser ? "#7aa8d4" : "var(--accent)",
          border: `1px solid ${isUser ? "var(--user-bubble-border)" : "var(--accent-bg)"}`,
        }}
      >
        {isUser ? "U" : "FC"}
      </div>

      {/* Bubble */}
      <div style={{ maxWidth: "min(680px, 85%)", display: "flex", flexDirection: "column", gap: 4, alignItems: isUser ? "flex-end" : "flex-start" }}>
        <div
          style={{
            padding: "10px 14px",
            borderRadius: isUser ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
            background: isUser ? "var(--user-bubble)" : "var(--surface)",
            border: `1px solid ${isUser ? "var(--user-bubble-border)" : "var(--border)"}`,
            fontSize: 14,
            lineHeight: 1.65,
            color: "var(--foreground)",
            wordBreak: "break-word",
          }}
        >
          {renderContent(message.content, message.role)}
          {isStreaming && (
            <span style={{ display: "inline-block", width: 8, height: 14, background: "var(--accent)", borderRadius: 2, marginLeft: 3, animation: "spin 0.8s steps(2) infinite", verticalAlign: "middle" }} />
          )}
        </div>
        <span style={{ fontSize: 11, color: "var(--text-muted)", paddingInline: 4 }}>
          {timeStr(message.timestamp)}
        </span>
      </div>
    </div>
  );
}
