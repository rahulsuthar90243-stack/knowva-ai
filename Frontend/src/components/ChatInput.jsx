import { useState } from 'react';

export default function ChatInput({ scopedCount, onSend, loading = false, disabled = false }) {
  const [value, setValue] = useState('');
  const submit = () => {
    if (!value.trim() || loading || disabled) return;
    onSend(value.trim());
    setValue('');
  };

  return (
    <div className="chat-input-wrap px-6 pb-4 pt-2 max-md:px-3 max-md:pb-3">
      <div className="rounded-2xl border border-[#233052] bg-[#0c1326] p-4 shadow-lg shadow-black/30 transition-all focus-within:border-[#7c3aed] focus-within:ring-2 focus-within:ring-[#7c3aed]/20 max-md:p-3.5">
        <textarea
          rows={2}
          className="w-full min-h-[50px] resize-none bg-transparent text-[14px] leading-relaxed text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 max-md:min-h-[44px] max-md:text-[15px]"
          value={value}
          placeholder={disabled ? 'Upload a document before asking a question…' : 'Ask a question about your uploaded documents…'}
          disabled={disabled || loading}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit(); }
          }}
        />
        <div className="mt-3 flex items-center justify-between gap-3 max-md:mt-2.5 max-md:border-t max-md:border-[#1b2744] max-md:pt-2.5">
          <div className="flex items-center gap-2.5 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
              Attach
            </span>
            <span className="scoped rounded-full border border-[#223050] bg-[#131d36] px-2.5 py-1 font-mono text-[11px] text-slate-300">
              {scopedCount} documents available
            </span>
          </div>
          <button
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-violet-950/50 transition-all hover:from-[#8b5cf6] hover:to-[#7c3aed] disabled:cursor-not-allowed disabled:opacity-45"
            onClick={submit}
            disabled={disabled || loading || !value.trim()}
          >
            {loading ? (
              'Thinking…'
            ) : (
              <>
                <span className="sm:hidden">Ask ↑</span>
                <span className="hidden sm:inline">Ask Knowva ↑</span>
              </>
            )}
          </button>
        </div>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-4 px-1 text-[11px] text-slate-500 max-md:hidden">
        <p>Answers are generated from your indexed document content.</p>
        <span className="font-mono text-[10.5px] text-slate-500">Enter to send · Shift+Enter newline</span>
      </div>
    </div>
  );
}
