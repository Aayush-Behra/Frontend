import { api } from "./api";
import { ChatMessage } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const chatService = {
  async getHistory(personaId: string) {
    const res = await api.get<{ data: ChatMessage[] }>(`/chats/${personaId}`);
    return res.data.data;
  },

  async sendMessage(personaId: string, message: string, documentId?: string) {
    const res = await api.post<{ data: { reply: string; messages: ChatMessage[] } }>(
      `/chats/${personaId}/message`,
      { message, documentId }
    );
    return res.data.data;
  },

  async clear(personaId: string) {
    await api.delete(`/chats/${personaId}`);
  },

  /**
   * Streams a persona reply token-by-token via SSE. Uses fetch + ReadableStream
   * directly (not axios) because axios doesn't expose a streaming body reader
   * in the browser in a way that's convenient for SSE parsing.
   */
  async streamMessage(
    personaId: string,
    message: string,
    documentId: string | undefined,
    onToken: (token: string) => void,
    onDone: () => void,
    onError: (err: string) => void
  ) {
    const response = await fetch(`${API_URL}/chats/${personaId}/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, documentId }),
    });

    if (!response.ok || !response.body) {
      onError(`Request failed with status ${response.status}`);
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const evt of events) {
        const line = evt.trim();
        if (!line.startsWith("data:")) continue;
        const jsonStr = line.slice(5).trim();
        try {
          const payload = JSON.parse(jsonStr);
          if (payload.token) onToken(payload.token);
          if (payload.error) onError(payload.error);
          if (payload.done) onDone();
        } catch {
          // Ignore malformed SSE chunks (e.g. keep-alive pings).
        }
      }
    }
  },
};
