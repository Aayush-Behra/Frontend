import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronRight, Plus, Trash2, PanelLeft } from "lucide-react";
import { useDocumentStore } from "../store/useDocumentStore";
import { WritingDoc } from "../types";

/**
 * Slides in from the left edge on hover/click, per the brief. Groups
 * chapters by volumeTitle (see WritingDocument model comment on why volumes
 * are a denormalized field rather than their own collection).
 */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const documents = useDocumentStore((s) => s.documents);
  const activeDocId = useDocumentStore((s) => s.activeDocId);
  const openDocument = useDocumentStore((s) => s.openDocument);
  const createChapter = useDocumentStore((s) => s.createChapter);
  const deleteDocument = useDocumentStore((s) => s.deleteDocument);

  const isOpen = open || pinned;

  const volumes = groupByVolume(documents);

  const handleNewChapter = (volumeTitle: string, volumeOrder: number) => {
    const nextOrder =
      Math.max(0, ...documents.filter((d) => d.volumeTitle === volumeTitle).map((d) => d.chapterOrder)) + 1;
    createChapter(volumeTitle, `Chapter ${nextOrder}`, volumeOrder, nextOrder);
  };

  const handleNewVolume = () => {
    const nextVolumeOrder = Math.max(0, ...documents.map((d) => d.volumeOrder)) + 1;
    createChapter(`Volume ${nextVolumeOrder}`, "Chapter 1", nextVolumeOrder, 1);
  };

  return (
    <>
      {/* Hover trigger strip along the left edge */}
      <div
        className="fixed left-0 top-0 h-full w-3 z-40"
        onMouseEnter={() => setOpen(true)}
      />

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onMouseLeave={() => !pinned && setOpen(false)}
            className="fixed left-0 top-0 h-full w-72 bg-white border-r border-slate-200 shadow-panel z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BookOpen size={18} className="text-slate-500" />
                <span className="font-medium text-sm text-ink">Manuscript</span>
              </div>
              <button
                aria-label={pinned ? "Unpin sidebar" : "Pin sidebar"}
                onClick={() => setPinned((p) => !p)}
                className={`p-1.5 rounded-md hover:bg-slate-100 transition-colors ${pinned ? "text-slate-700" : "text-slate-400"}`}
              >
                <PanelLeft size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin px-3 py-3 space-y-4">
              {volumes.map((vol) => (
                <div key={vol.title}>
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {vol.title}
                    </span>
                    <button
                      onClick={() => handleNewChapter(vol.title, vol.order)}
                      className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                      aria-label={`Add chapter to ${vol.title}`}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {vol.chapters.map((doc) => (
                      <button
                        key={doc._id}
                        onClick={() => openDocument(doc._id)}
                        className={`group w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-sm text-left transition-colors ${
                          activeDocId === doc._id
                            ? "bg-slate-100 text-ink font-medium"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <ChevronRight size={12} className="text-slate-300 shrink-0" />
                          {doc.chapterTitle}
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] text-slate-400">{doc.wordCount}w</span>
                          <Trash2
                            size={12}
                            className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-opacity"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteDocument(doc._id);
                            }}
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {volumes.length === 0 && (
                <p className="text-sm text-slate-400 px-2">No chapters yet.</p>
              )}
            </div>

            <div className="p-3 border-t border-slate-100">
              <button
                onClick={handleNewVolume}
                className="w-full flex items-center justify-center gap-1.5 text-sm py-2 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:border-slate-400 hover:text-slate-700 transition-colors"
              >
                <Plus size={14} /> New volume
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function groupByVolume(documents: WritingDoc[]) {
  const map = new Map<string, { title: string; order: number; chapters: WritingDoc[] }>();
  for (const doc of documents) {
    const existing = map.get(doc.volumeTitle);
    if (existing) {
      existing.chapters.push(doc);
    } else {
      map.set(doc.volumeTitle, { title: doc.volumeTitle, order: doc.volumeOrder, chapters: [doc] });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => a.order - b.order)
    .map((v) => ({ ...v, chapters: v.chapters.sort((a, b) => a.chapterOrder - b.chapterOrder) }));
}
