import { create } from "zustand";
import { ChatMessage } from "../types";
import { chatService } from "../services/chatService";

interface ChatState {
  // Keyed by personaId so each persona keeps its own separate history in memory.
  historyByPersona: Record<string, ChatMessage[]>;
  streamingText: string;
  isStreaming: boolean;
  loadHistory: (personaId: string) => Promise<void>;
  sendMessage: (personaId: string, message: string, documentId?: string) => Promise<void>;
  clearHistory: (personaId: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  historyByPersona: {},
  streamingText: "",
  isStreaming: false,

  loadHistory: async (personaId) => {
    if (get().historyByPersona[personaId]) return; // already cached this session
    const messages = await chatService.getHistory(personaId);
    set({ historyByPersona: { ...get().historyByPersona, [personaId]: messages } });
  },

  sendMessage: async (personaId, message, documentId) => {
    const current = get().historyByPersona[personaId] ?? [];
    const userMsg: ChatMessage = { role: "user", content: message, createdAt: new Date().toISOString() };

    set({
      historyByPersona: { ...get().historyByPersona, [personaId]: [...current, userMsg] },
      isStreaming: true,
      streamingText: "",
    });

    await chatService.streamMessage(
      personaId,
      message,
      documentId,
      (token) => set({ streamingText: get().streamingText + token }),
      () => {
        const finalText = get().streamingText;
        const withReply = [
          ...get().historyByPersona[personaId],
          { role: "assistant" as const, content: finalText, createdAt: new Date().toISOString() },
        ];
        set({
          historyByPersona: { ...get().historyByPersona, [personaId]: withReply },
          isStreaming: false,
          streamingText: "",
        });
      },
      (_err) => {
        console.log(_err);
        const withError = [
          ...get().historyByPersona[personaId],
          {
            role: "assistant" as const,
            content: "Sorry — something went wrong generating a reply. Please try again.",
            createdAt: new Date().toISOString(),
          },
        ];
        set({
          historyByPersona: { ...get().historyByPersona, [personaId]: withError },
          isStreaming: false,
          streamingText: "",
        });
      }
    );
  },

  clearHistory: async (personaId) => {
    await chatService.clear(personaId);
    set({ historyByPersona: { ...get().historyByPersona, [personaId]: [] } });
  },
}));
