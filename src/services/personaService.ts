import { api } from "./api";
import { Persona } from "../types";

export const personaService = {
  async list() {
    const res = await api.get<{ data: Persona[] }>("/personas");
    return res.data.data;
  },
  async create(payload: Partial<Persona>) {
    const res = await api.post<{ data: Persona }>("/personas", payload);
    return res.data.data;
  },
  async update(id: string, payload: Partial<Persona>) {
    const res = await api.put<{ data: Persona }>(`/personas/${id}`, payload);
    return res.data.data;
  },
  async remove(id: string) {
    await api.delete(`/personas/${id}`);
  },
};
