"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import { loadConversations, saveConversations } from "./lib/storage";
import type { Conversation, Message, ModelId } from "./types";

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [model, setModel] = useState<ModelId>("claude-sonnet-4-6");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [ready, setReady] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const convs = loadConversations();
    setConversations(convs);
    if (convs.length > 0) setActiveId(convs[0].id);
    setReady(true);
  }, []);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const updateConversations = useCallback((updated: Conversation[]) => {
    setConversations(updated);
    saveConversations(updated);
  }, []);

  function newChat() {
    setActiveId(null);
  }

  function selectConversation(id: string) {
    setActiveId(id);
    const conv = conversations.find((c) => c.id === id);
    if (conv) setModel(conv.model as ModelId);
  }

  function deleteConversation(id: string) {
    const updated = conversations.filter((c) => c.id !== id);
    updateConversations(updated);
    if (activeId === id) setActiveId(updated[0]?.id ?? null);
  }

  // Called by ChatWindow when user sends a message
  const sendMessage = useCallback(
    async (
      content: string,
      onChunk: (t: string) => void,
      onDone: (t: string) => void,
    ) => {
      // Build or find the conversation
      let convId = activeId;
      let conv: Conversation;
      let currentConvs = conversations;

      if (!convId) {
        // Start a new conversation
        conv = {
          id: crypto.randomUUID(),
          title: content.length > 50 ? content.slice(0, 47) + "…" : content,
          messages: [],
          model,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        convId = conv.id;
        currentConvs = [conv, ...conversations];
        setActiveId(convId);
      } else {
        conv = currentConvs.find((c) => c.id === convId)!;
      }

      // Add user message
      const userMsg: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: Date.now(),
      };
      const withUser: Conversation = {
        ...conv,
        messages: [...conv.messages, userMsg],
        updatedAt: Date.now(),
      };
      const afterUser = currentConvs.map((c) => (c.id === convId ? withUser : c));
      updateConversations(afterUser);

      // Stream from API
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          messages: withUser.messages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        assistantText += chunk;
        onChunk(chunk);
      }

      onDone(assistantText);

      // Save assistant message
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: assistantText,
        timestamp: Date.now(),
      };
      const withAssistant: Conversation = {
        ...withUser,
        messages: [...withUser.messages, assistantMsg],
        updatedAt: Date.now(),
      };
      const finalConvs = afterUser.map((c) => (c.id === convId ? withAssistant : c));
      updateConversations(finalConvs);
    },
    [activeId, conversations, model, updateConversations],
  );

  if (!ready) return null;

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Sidebar — hidden on mobile unless open */}
      <div
        style={{
          display: sidebarOpen ? "flex" : "none",
          position: "relative",
          zIndex: 20,
          height: "100%",
        }}
      >
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          model={model}
          onSelect={selectConversation}
          onNew={newChat}
          onDelete={deleteConversation}
          onModelChange={setModel}
          onClose={() => setSidebarOpen(false)}
        />
      </div>

      {/* Chat */}
      <ChatWindow
        conversation={activeConversation}
        model={model}
        onSendMessage={sendMessage}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
      />
    </div>
  );
}
