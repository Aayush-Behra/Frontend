import { motion } from "framer-motion";

export function UserMessage({ content }: { content: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex justify-end"
    >
      <div className="max-w-[85%] bg-ink text-white text-sm leading-relaxed rounded-2xl rounded-br-md px-4 py-2.5">
        {content}
      </div>
    </motion.div>
  );
}

export function AIMessage({
  content,
  personaName,
  streaming,
}: {
  content: string;
  personaName?: string;
  streaming?: boolean;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start">
      <div className="max-w-[85%]">
        {personaName && (
          <p className="text-[11px] font-medium text-slate-400 mb-1 px-1">{personaName}</p>
        )}
        <div className="bg-slate-50 text-ink text-sm leading-relaxed rounded-2xl rounded-bl-md px-4 py-2.5 whitespace-pre-wrap">
          {content}
          {streaming && (
            <span className="inline-block w-1.5 h-3.5 bg-slate-400 ml-0.5 align-middle animate-pulse-soft" />
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bg-slate-50 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-pulse-soft"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
