"use client";

import type { Conversation, ModelId } from "../types";
import { MODELS } from "../types";

interface Props {
  conversations: Conversation[];
  activeId: string | null;
  model: ModelId;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onModelChange: (m: ModelId) => void;
  onClose?: () => void;
}

function timeLabel(ts: number) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function Sidebar({
  conversations, activeId, model,
  onSelect, onNew, onDelete, onModelChange, onClose,
}: Props) {
  return (
    <div style={{
      width: 260,
      flexShrink: 0,
      display: "flex",
      flexDirection: "column",
      background: "var(--surface)",
      borderRight: "1px solid var(--border)",
      height: "100%",
      overflow: "hidden",
    }}>
      {/* Header */}
      <div style={{ padding: "14px 14px 10px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 800, fontFamily: "monospace", fontSize: 15, color: "var(--accent)", flex: 1 }}>Freed-Chat</span>
        {onClose && (
          <button
            onClick={onClose}
            style={{ fontSize: 18, background: "none", border: "none", color: "var(--text-muted)", lineHeight: 1, padding: "2px 6px" }}
          >
            ×
          </button>
        )}
      </div>

      {/* New chat */}
      <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
        <button
          onClick={onNew}
          style={{
            width: "100%", padding: "9px 12px", borderRadius: 8,
            background: "var(--accent)", color: "#fff", border: "none",
            fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 8,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Model selector */}
      <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", marginBottom: 6 }}>Model</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {MODELS.map((m) => (
            <button
              key={m.id}
              onClick={() => onModelChange(m.id as ModelId)}
              style={{
                padding: "7px 10px", borderRadius: 7, textAlign: "left",
                background: model === m.id ? "var(--accent-bg)" : "transparent",
                border: `1px solid ${model === m.id ? "var(--accent)" : "transparent"}`,
                display: "flex", alignItems: "center", justifyContent: "space-between",
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: model === m.id ? "var(--accent)" : "var(--foreground)" }}>{m.label}</span>
              <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{m.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Conversation list */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 8px" }}>
        {conversations.length === 0 ? (
          <p style={{ fontSize: 12, color: "var(--text-muted)", textAlign: "center", padding: "20px 8px" }}>No conversations yet</p>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 10px", borderRadius: 8, marginBottom: 2,
                background: activeId === conv.id ? "var(--surface-2)" : "transparent",
                border: `1px solid ${activeId === conv.id ? "var(--border)" : "transparent"}`,
                cursor: "pointer",
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: "var(--foreground)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {conv.title}
                </p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 1 }}>
                  {timeLabel(conv.updatedAt)} · {conv.messages.length} msg{conv.messages.length !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(conv.id); }}
                style={{
                  flexShrink: 0, fontSize: 14, lineHeight: 1, padding: "2px 6px",
                  background: "none", border: "none", color: "var(--text-muted)",
                  borderRadius: 4, opacity: 0.6,
                }}
                title="Delete"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: "10px 14px", borderTop: "1px solid var(--border)" }}>
        <a href="https://freedprojects.vercel.app" style={{ fontSize: 11, color: "var(--text-muted)" }}>← Portfolio</a>
      </div>
    </div>
  );
}
