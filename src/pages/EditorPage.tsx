import { useEffect } from "react";
import { MainLayout } from "../layouts/MainLayout";
import { Topbar } from "../components/Topbar";
import { WritingCanvas } from "../components/WritingCanvas";
import { ChatWindow } from "../components/ChatWindow";
import { useDocumentStore } from "../store/useDocumentStore";

export function EditorPage() {
  const fetchDocuments = useDocumentStore((s) => s.fetchDocuments);
  const documents = useDocumentStore((s) => s.documents);
  const createChapter = useDocumentStore((s) => s.createChapter);

  useEffect(() => {
    fetchDocuments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // First-time users get a starter chapter so the canvas is never empty.
  useEffect(() => {
    if (documents.length === 0) {
      const timer = setTimeout(() => {
        if (useDocumentStore.getState().documents.length === 0) {
          createChapter("Volume 1", "Chapter 1", 1, 1);
        }
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [documents.length, createChapter]);

  return (
    <MainLayout>
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <div className="flex-1 flex min-h-0">
          <div className="flex-[4] min-w-0 flex flex-col">
            <WritingCanvas />
          </div>
          <div className="flex-[1] min-w-[320px] max-w-[420px]">
            <ChatWindow />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
