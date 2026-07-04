import { create } from "zustand";
import { Persona } from "../types";
import { personaService } from "../services/personaService";

interface PersonaState {
  personas: Persona[];
  activePersonaId: string | null;
  loading: boolean;
  fetchPersonas: () => Promise<void>;
  addPersona: (payload: Partial<Persona>) => Promise<void>;
  updatePersona: (id: string, payload: Partial<Persona>) => Promise<void>;
  removePersona: (id: string) => Promise<void>;
  setActivePersona: (id: string) => void;
}

export const usePersonaStore = create<PersonaState>((set, get) => ({
  personas: [],
  activePersonaId: null,
  loading: false,

  fetchPersonas: async () => {
    set({ loading: true });
    try {
      const personas = await personaService.list();
      set({
        personas,
        // Default to the first persona (General AI) if nothing is active yet.
        activePersonaId: get().activePersonaId ?? personas[0]?._id ?? null,
      });
    } finally {
      set({ loading: false });
    }
  },

  addPersona: async (payload) => {
    const persona = await personaService.create(payload);
    set({ personas: [...get().personas, persona], activePersonaId: persona._id });
  },

  updatePersona: async (id, payload) => {
    const updated = await personaService.update(id, payload);
    set({ personas: get().personas.map((p) => (p._id === id ? updated : p)) });
  },

  removePersona: async (id) => {
    await personaService.remove(id);
    const remaining = get().personas.filter((p) => p._id !== id);
    set({
      personas: remaining,
      activePersonaId:
        get().activePersonaId === id ? remaining[0]?._id ?? null : get().activePersonaId,
    });
  },

  setActivePersona: (id) => set({ activePersonaId: id }),
}));
