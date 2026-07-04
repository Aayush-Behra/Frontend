import { api } from "./api";
import { WritingDoc } from "../types";

export const documentService = {
  async list() {
    const res = await api.get<{ data: WritingDoc[] }>("/documents");
    return res.data.data;
  },
  async get(id: string) {
    const res = await api.get<{ data: WritingDoc }>(`/documents/${id}`);
    return res.data.data;
  },
  async create(payload: Partial<WritingDoc>) {
    const res = await api.post<{ data: WritingDoc }>("/documents", payload);
    return res.data.data;
  },
  async update(id: string, payload: Partial<WritingDoc>) {
    const res = await api.patch<{ data: Partial<WritingDoc> }>(`/documents/${id}`, payload);
    return res.data.data;
  },
  async remove(id: string) {
    await api.delete(`/documents/${id}`);
  },
};
