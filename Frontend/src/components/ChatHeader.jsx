export default function ChatHeader({ title, docCount, mobileView, onMobileViewChange, onMenuClick }) {
  return (
    <div className="border-b border-[#1c2640] bg-[#080d1b]/95">
      <header className="chat-header flex items-center justify-between gap-3 px-6 py-4 max-md:px-4 max-md:py-3">
        <button className="mobile-menu-button" onClick={onMenuClick} aria-label="Open chat history">&#9776;</button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[17px] font-bold tracking-tight text-slate-100 max-md:text-[15px]">
            {mobileView === 'documents' ? 'Documents' : title}
          </h1>
          <p className="mt-0.5 text-xs text-slate-400 max-md:font-mono max-md:text-[11px]">
            {mobileView === 'documents' ? (
              `${docCount} files in your workspace`
            ) : (
              <>
                <span className="sm:hidden">Knowva AI · {docCount} docs scoped</span>
                <span className="hidden sm:inline">Grounded in {docCount} active workspace documents</span>
              </>
            )}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#223050] bg-[#0e162b] px-3 py-1 font-mono text-[11px] text-slate-200 sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-[11.5px]">
          <i className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          <span className="sm:hidden">v2.4</span>
          <span className="hidden sm:inline">Knowva-RAG v2.4</span>
        </span>
      </header>
      <nav
        className="mobile-tabs mx-3 mb-3 flex gap-1 rounded-xl border border-[#1f2b48] bg-[#0d1426] p-1 md:hidden"
        aria-label="Workspace views"
      >
        <button
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
            mobileView === 'chat'
              ? 'bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] text-white shadow-sm shadow-violet-950/50'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-current={mobileView === 'chat' ? 'page' : undefined}
          onClick={() => onMobileViewChange('chat')}
        >
          AI Chat
        </button>
        <button
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-all ${
            mobileView === 'documents'
              ? 'bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] text-white shadow-sm shadow-violet-950/50'
              : 'text-slate-300 hover:text-white'
          }`}
          aria-current={mobileView === 'documents' ? 'page' : undefined}
          onClick={() => onMobileViewChange('documents')}
        >
          Documents ({docCount})
        </button>
      </nav>
    </div>
  );
}
