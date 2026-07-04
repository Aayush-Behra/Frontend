import { useState } from "react";
import { motion } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { usePersonaStore } from "../store/usePersonaStore";

const PRESET_COLORS = ["#64748B", "#94A3B8", "#0F172A", "#475569", "#CBD5E1"];

export function PersonaEditorModal({ onClose }: { onClose: () => void }) {
  const addPersona = usePersonaStore((s) => s.addPersona);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [personality, setPersonality] = useState("");
  const [tone, setTone] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const canSave = name.trim() && role.trim();

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await addPersona({ name, role, personality, tone, description, color });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-ink/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="bg-white rounded-2xl shadow-panel w-full max-w-md p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-medium text-ink">New persona</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3">
          <Field label="Name" value={name} onChange={setName} placeholder="Sherlock" />
          <Field label="Role" value={role} onChange={setRole} placeholder="Detective" />
          <Field
            label="Personality"
            value={personality}
            onChange={setPersonality}
            placeholder="Sarcastic, emotionally distant, highly observant"
          />
          <Field label="Tone" value={tone} onChange={setTone} placeholder="Cold and analytical" />
          <Field
            label="Description"
            value={description}
            onChange={setDescription}
            placeholder="Observes everything, speaks logically."
            textarea
          />
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Color</label>
            <div className="flex gap-2">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${
                    color === c ? "border-ink scale-110" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Choose color ${c}`}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={!canSave || saving}
          className="w-full mt-5 flex items-center justify-center gap-1.5 bg-ink text-white text-sm py-2.5 rounded-xl disabled:opacity-40 hover:bg-slate-800 transition-colors"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : "Create persona"}
        </button>
      </motion.div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="text-xs text-slate-500 mb-1.5 block">{label}</label>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={2}
          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 resize-none focus:border-slate-400"
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:border-slate-400"
        />
      )}
    </div>
  );
}
