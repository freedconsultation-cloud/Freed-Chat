export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  model: string;
  createdAt: number;
  updatedAt: number;
}

export const MODELS = [
  { id: "claude-sonnet-4-6",        label: "Sonnet 4.6",  desc: "Balanced" },
  { id: "claude-haiku-4-5-20251001", label: "Haiku 4.5",   desc: "Fast" },
  { id: "claude-opus-4-8",           label: "Opus 4.8",    desc: "Powerful" },
] as const;

export type ModelId = typeof MODELS[number]["id"];
