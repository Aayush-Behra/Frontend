import { useEffect, useRef } from "react";
import { useDebounce } from "./useDebounce";
import { useDocumentStore } from "../store/useDocumentStore";

/**
 * Debounces canvas edits and persists them automatically. Kept as a hook
 * (rather than inline in WritingCanvas) so the autosave policy — how long
 * to wait, when to skip saving — lives in one testable place.
 */
export function useAutoSave(delayMs = 1200) {
  const activeContent = useDocumentStore((s) => s.activeContent);
  const activeDocId = useDocumentStore((s) => s.activeDocId);
  const saveActiveDocument = useDocumentStore((s) => s.saveActiveDocument);
  const debouncedContent = useDebounce(activeContent, delayMs);
  const lastSavedContent = useRef<string>("");

  useEffect(() => {
    if (!activeDocId) return;
    if (debouncedContent === lastSavedContent.current) return;
    lastSavedContent.current = debouncedContent;
    saveActiveDocument();
  }, [debouncedContent, activeDocId, saveActiveDocument]);
}
