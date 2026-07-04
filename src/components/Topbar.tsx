import { Feather, Cloud } from "lucide-react";

export function Topbar() {
  return (
    <header className="h-14 shrink-0 flex items-center justify-between px-5 border-b border-slate-100">
      <div className="flex items-center gap-2">
        <Feather size={16} className="text-slate-500" />
        <span className="font-serif text-sm text-ink tracking-wide">Inspire Inks</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors"
          title="Notion sync"
        >
          <Cloud size={14} /> Sync
        </button>
      </div>
    </header>
  );
}
