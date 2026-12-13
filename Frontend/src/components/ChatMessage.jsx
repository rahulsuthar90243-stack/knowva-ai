import ReactMarkdown from 'react-markdown';

export function UserMessage({ text }) {
  return (
    <div className="self-end max-w-[min(92%,740px)] rounded-2xl rounded-br-sm border border-[#253559] bg-gradient-to-br from-[#16223d] to-[#121c34] px-4 py-3 text-[14px] leading-relaxed text-slate-100 shadow-md shadow-black/20">
      {text}
    </div>
  );
}

export function AIMessage({ text, error = false, pending = false }) {
  return (
    <div className={`flex items-start gap-3.5 ${error ? 'ai-error' : ''}`}>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-sm text-white shadow-md shadow-violet-950/50">
        ✦
      </div>
      <div className="ai-body min-w-0 flex-1 text-[14px] leading-relaxed text-slate-200">
        <div className="mb-1 flex items-center gap-2">
          <b className="text-[13px] font-semibold text-slate-100">Knowva AI</b>
        </div>
        {pending ? <p className="text-slate-400">{text}</p> : <ReactMarkdown>{text}</ReactMarkdown>}
      </div>
    </div>
  );
}
