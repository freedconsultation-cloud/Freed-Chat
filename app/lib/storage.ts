import type { Conversation } from "../types";

const KEY = "freed-chat-v1";

export function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveConversations(convs: Conversation[]) {
  localStorage.setItem(KEY, JSON.stringify(convs));
}
