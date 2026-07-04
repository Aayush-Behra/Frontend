import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, X, Loader2 } from "lucide-react";
import { aiToolsService } from "../services/aiToolsService";
import { ToolName } from "../types";

const TOOL_LABELS: Record<ToolName, string> = {
  synonym: "Find synonyms",
  antonym: "Find antonyms",
  dialogue_improver: "Improve dialogue",
  tone_modifier: "Change tone",
};

/**
 * Small in-chat utility panel for the four writing tools from the brief.
 * Kept separate from the main chat flow (rather than routed through the
 * persona chat) since tool calls are single-shot utilities, not conversation.
 */
export function ToolsMenu() {
  const [open, setOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolName | null>(null);
  const [input, setInput] = useState("");
  const [tone, setTone] = useState("dramatic");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const runTool = async () => {
    if (!activeTool || !input.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const payload =
        activeTool === "dialogue_improver"
          ? { dialogue: input }
          : activeTool === "tone_modifier"
          ? { text: input, targetTone: tone }
          : { word: input };
      const res = await aiToolsService.run(activeTool, payload);
      setResult(res);
    } catch {
      setResult("Something went wrong running this tool. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`p-2 rounded-lg transition-colors ${open ? "bg-slate-100 text-ink" : "text-slate-400 hover:bg-slate-50"}`}
        aria-label="Writing tools"
      >
        <Wand2 size={16} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-12 right-0 w-80 bg-white border border-slate-200 rounded-2xl shadow-panel p-4 z-20"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-ink">Writing tools</span>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X size={14} />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {(Object.keys(TOOL_LABELS) as ToolName[]).map((tool) => (
                <button
                  key={tool}
                  onClick={() => {
                    setActiveTool(tool);
                    setResult("");
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs transition-colors ${
                    activeTool === tool ? "bg-ink text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {TOOL_LABELS[tool]}
                </button>
              ))}
            </div>

            {activeTool && (
              <div className="space-y-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    activeTool === "dialogue_improver"
                      ? "Paste the dialogue line…"
                      : activeTool === "tone_modifier"
                      ? "Paste the passage…"
                      : "Enter a word or phrase…"
                  }
                  rows={3}
                  className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 resize-none focus:border-slate-400"
                />
                {activeTool === "tone_modifier" && (
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
                  >
                    {["funny", "emotional", "dramatic", "dark"].map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                )}
                <button
                  onClick={runTool}
                  disabled={loading || !input.trim()}
                  className="w-full flex items-center justify-center gap-1.5 bg-ink text-white text-sm py-2 rounded-lg disabled:opacity-40 hover:bg-slate-800 transition-colors"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : "Run"}
                </button>
                {result && (
                  <div className="text-sm bg-slate-50 rounded-lg p-3 text-ink whitespace-pre-wrap">{result}</div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
