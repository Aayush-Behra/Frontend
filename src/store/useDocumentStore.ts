import { create } from "zustand";
import { WritingDoc } from "../types";
import { documentService } from "../services/documentService";

interface DocumentState {
  documents: WritingDoc[];
  activeDocId: string | null;
  activeContent: string;
  saving: boolean;
  lastSavedAt: string | null;
  fetchDocuments: () => Promise<void>;
  openDocument: (id: string) => Promise<void>;
  createChapter: (volumeTitle: string, chapterTitle: string, volumeOrder?: number, chapterOrder?: number) => Promise<void>;
  updateContent: (content: string) => void;
  saveActiveDocument: () => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
}

export const useDocumentStore = create<DocumentState>((set, get) => ({
  documents: [],
  activeDocId: null,
  activeContent: "",
  saving: false,
  lastSavedAt: null,

  fetchDocuments: async () => {
    const documents = await documentService.list();
    set({ documents });
    if (!get().activeDocId && documents[0]) {
      await get().openDocument(documents[0]._id);
    }
  },

  openDocument: async (id) => {
    const doc = await documentService.get(id);
    set({ activeDocId: id, activeContent: doc.content ?? "" });
  },

  createChapter: async (volumeTitle, chapterTitle, volumeOrder = 1, chapterOrder = 1) => {
    const doc = await documentService.create({ volumeTitle, chapterTitle, volumeOrder, chapterOrder, content: "" });
    set({ documents: [...get().documents, doc], activeDocId: doc._id, activeContent: "" });
  },

  updateContent: (content) => set({ activeContent: content }),

  saveActiveDocument: async () => {
    const { activeDocId, activeContent } = get();
    if (!activeDocId) return;
    set({ saving: true });
    try {
      const result = await documentService.update(activeDocId, { content: activeContent });
      set({
        lastSavedAt: new Date().toISOString(),
        documents: get().documents.map((d) =>
          d._id === activeDocId
            ? { ...d, wordCount: result.wordCount ?? d.wordCount, charCount: result.charCount ?? d.charCount }
            : d
        ),
      });
    } finally {
      set({ saving: false });
    }
  },

  deleteDocument: async (id) => {
    await documentService.remove(id);
    const remaining = get().documents.filter((d) => d._id !== id);
    set({
      documents: remaining,
      activeDocId: get().activeDocId === id ? remaining[0]?._id ?? null : get().activeDocId,
      activeContent: get().activeDocId === id ? "" : get().activeContent,
    });
  },
}));
