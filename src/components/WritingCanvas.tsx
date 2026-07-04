import { useEffect, useRef } from "react";
import { Check, Loader2 } from "lucide-react";
import { useDocumentStore } from "../store/useDocumentStore";
import { useAutoSave } from "../hooks/useAutoSave";

/**
 * The 80%-width writing surface. Uses a contentEditable div rather than a
 * full rich-text-editor library to keep the bundle light — formatting needs
 * here are modest (paragraphs, bold/italic via native browser commands),
 * and it's trivial to swap for TipTap/Slate later without touching the
 * surrounding layout or autosave logic.
 */
export function WritingCanvas() {
  const activeDocId = useDocumentStore((s) => s.activeDocId);
  const activeContent = useDocumentStore((s) => s.activeContent);
  const updateContent = useDocumentStore((s) => s.updateContent);
  const saving = useDocumentStore((s) => s.saving);
  const lastSavedAt = useDocumentStore((s) => s.lastSavedAt);
  const documents = useDocumentStore((s) => s.documents);
  const editorRef = useRef<HTMLDivElement>(null);

  useAutoSave();

  const activeDoc = documents.find((d) => d._id === activeDocId);

  // Sync content into the DOM only when switching documents, not on every
  // keystroke — otherwise we'd fight the browser's own cursor position.
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== activeContent) {
      editorRef.current.innerHTML = activeContent || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDocId]);

  const plainText = stripHtml(activeContent);
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;
  const charCount = plainText.length;

  if (!activeDocId) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400">
        <p>Select or create a chapter from the sidebar to start writing.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full min-w-0">
      <div className="flex items-center justify-between px-10 pt-8 pb-4">
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide">{activeDoc?.volumeTitle}</p>
          <h1 className="text-2xl font-serif text-ink mt-0.5">{activeDoc?.chapterTitle}</h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          {saving ? (
            <>
              <Loader2 size={12} className="animate-spin" /> Saving…
            </>
          ) : lastSavedAt ? (
            <>
              <Check size={12} className="text-slate-400" /> Saved
            </>
          ) : null}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin px-10 pb-10">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => updateContent((e.target as HTMLDivElement).innerHTML)}
          className="writing-canvas max-w-3xl mx-auto min-h-[60vh] outline-none"
          data-placeholder="Start writing your scene…"
        />
      </div>

      <div className="px-10 py-3 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-400">
        <span>{wordCount} words</span>
        <span>{charCount} characters</span>
      </div>
    </div>
  );
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
