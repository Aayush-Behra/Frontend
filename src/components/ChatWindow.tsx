import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { usePersonaStore } from "../store/usePersonaStore";
import { useChatStore } from "../store/useChatStore";
import { useDocumentStore } from "../store/useDocumentStore";
import { PersonaTabs } from "./PersonaTabs";
import { AIMessage, UserMessage, TypingIndicator } from "./ChatMessages";
import { ToolsMenu } from "./ToolsMenu";
import { PersonaEditorModal } from "./PersonaEditorModal";

export function ChatWindow() {
  const activePersonaId = usePersonaStore((s) => s.activePersonaId);
  const personas = usePersonaStore((s) => s.personas);
  const historyByPersona = useChatStore((s) => s.historyByPersona);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const streamingText = useChatStore((s) => s.streamingText);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const activeDocId = useDocumentStore((s) => s.activeDocId);

  const [input, setInput] = useState("");
  const [showPersonaModal, setShowPersonaModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activePersona = personas.find((p) => p._id === activePersonaId);
  const messages = activePersonaId ? historyByPersona[activePersonaId] ?? [] : [];

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, streamingText]);

  const handleSend = () => {
    if (!input.trim() || !activePersonaId || isStreaming) return;
    sendMessage(activePersonaId, input.trim(), activeDocId ?? undefined);
    setInput("");
  };

  return (
    <div className="w-full h-full flex flex-col bg-white border-l border-slate-200">
      <PersonaTabs onCreatePersona={() => setShowPersonaModal(true)} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-3">
        {messages.length === 0 && !isStreaming && (
          <div className="h-full flex items-center justify-center text-center px-6">
            <p className="text-sm text-slate-400">
              {activePersona
                ? `Ask ${activePersona.name} for help continuing your scene.`
                : "Choose a persona above to start chatting."}
            </p>
          </div>
        )}

        {messages.map((m, i) =>
          m.role === "user" ? (
            <UserMessage key={i} content={m.content} />
          ) : (
            <AIMessage key={i} content={m.content} personaName={activePersona?.name} />
          )
        )}

        {isStreaming && streamingText && (
          <AIMessage content={streamingText} personaName={activePersona?.name} streaming />
        )}
        {isStreaming && !streamingText && <TypingIndicator />}
      </div>

      <div className="p-3 border-t border-slate-100 flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder={activePersona ? `Message ${activePersona.name}…` : "Select a persona…"}
          rows={1}
          disabled={!activePersonaId}
          className="flex-1 resize-none text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 max-h-32 focus:border-slate-400 disabled:bg-slate-50"
        />
        <ToolsMenu />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isStreaming}
          className="p-2.5 rounded-xl bg-ink text-white disabled:opacity-30 hover:bg-slate-800 transition-colors"
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </div>

      {showPersonaModal && <PersonaEditorModal onClose={() => setShowPersonaModal(false)} />}
    </div>
  );
}
