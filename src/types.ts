export type PersonaKind = "default" | "custom";

export interface Persona {
  _id: string;
  name: string;
  role: string;
  personality: string;
  tone: string;
  description: string;
  memory: string;
  kind: PersonaKind;
  color?: string;
  createdAt: string;
}

export type MessageRole = "user" | "assistant" | "tool";

export interface ChatMessage {
  role: MessageRole;
  content: string;
  toolName?: string;
  createdAt: string;
}

export interface WritingDoc {
  _id: string;
  volumeTitle: string;
  volumeOrder: number;
  chapterTitle: string;
  chapterOrder: number;
  content?: string;
  wordCount: number;
  charCount: number;
  isDraft: boolean;
  updatedAt: string;
}

export type ToolName = "synonym" | "antonym" | "dialogue_improver" | "tone_modifier";
