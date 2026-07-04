import { useEffect } from "react";
import { Plus } from "lucide-react";
import { usePersonaStore } from "../store/usePersonaStore";
import { useChatStore } from "../store/useChatStore";

export function PersonaTabs({ onCreatePersona }: { onCreatePersona: () => void }) {
  const personas = usePersonaStore((s) => s.personas);
  const activePersonaId = usePersonaStore((s) => s.activePersonaId);
  const setActivePersona = usePersonaStore((s) => s.setActivePersona);
  const fetchPersonas = usePersonaStore((s) => s.fetchPersonas);
  const loadHistory = useChatStore((s) => s.loadHistory);

  useEffect(() => {
    fetchPersonas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (activePersonaId) loadHistory(activePersonaId);
  }, [activePersonaId, loadHistory]);

  return (
    <div className="flex items-center gap-1.5 px-4 pt-4 pb-3 overflow-x-auto scrollbar-thin border-b border-slate-100">
      {personas.map((persona) => (
        <button
          key={persona._id}
          onClick={() => setActivePersona(persona._id)}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
            activePersonaId === persona._id
              ? "bg-ink text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          {persona.name}
        </button>
      ))}
      <button
        onClick={onCreatePersona}
        className="shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
        aria-label="Create new persona"
      >
        <Plus size={13} />
      </button>
    </div>
  );
}
