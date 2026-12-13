import knowvaLogo from '../assets/knowva-ai.jpeg';

function getGroupLabel(value) {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  today.setHours(0, 0, 0, 0);
  yesterday.setHours(0, 0, 0, 0);
  yesterday.setDate(yesterday.getDate() - 1);
  const chatDate = new Date(date);
  chatDate.setHours(0, 0, 0, 0);
  if (chatDate.getTime() === today.getTime()) return 'Today';
  if (chatDate.getTime() === yesterday.getTime()) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getTimeLabel(value) {
  const date = new Date(value);
  if (getGroupLabel(value) === 'Today') {
    return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function Sidebar({ chats, activeId, onSelect, onNewChat, onDeleteChat, historyError, onRetry, isOpen, onClose, user, onLogout, logoutError }) {
  const groups = chats.reduce((result, chat) => {
    const group = getGroupLabel(chat.updatedAt);
    (result[group] ||= []).push(chat);
    return result;
  }, {});

  return (
    <aside
      className={`sidebar ${isOpen ? 'mobile-open' : ''} flex flex-col gap-3 bg-[#080d1b] border-r border-[#1c2640] px-3.5 py-5 min-w-0`}
      aria-label="Chat history"
    >
      <div className="mobile-sidebar-header">
        <b>Chat history</b>
        <button className="mobile-close-button" onClick={onClose} aria-label="Close chat history">×</button>
      </div>

      <div className="flex items-center gap-3 px-1 pb-2">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#322966]/70 bg-gradient-to-br from-[#2b2163] to-[#1a163d] shadow-inner">
          <img
            src={knowvaLogo}
            alt="Knowva AI logo"
            className="h-full w-full scale-125 object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="text-[16px] font-bold tracking-tight text-slate-100 leading-tight">
            Knowva AI
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-400">
            Pro Workspace
          </div>
        </div>
      </div>

      <button
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#6d28d9] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-lg shadow-violet-950/50 transition-all hover:from-[#8b5cf6] hover:to-[#7c3aed] active:scale-[0.99]"
        onClick={onNewChat}
      >
        <span className="text-base leading-none">+</span>
        <span>New Chat</span>
      </button>

      {historyError && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-2.5 py-2 text-xs leading-relaxed text-rose-200" role="alert">
          {historyError}{' '}
          <button className="ml-1 font-semibold text-violet-300 underline hover:text-violet-200" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 space-y-4 overflow-y-auto pr-0.5 [scrollbar-color:#293957_transparent]">
        {Object.entries(groups).map(([group, groupChats]) => (
          <div key={group}>
            <div className="px-2 pb-1.5 pt-1 text-[11.5px] font-medium text-slate-400">
              {group}
            </div>
            <div className="space-y-1">
              {groupChats.map((chat) => {
                const isActive = chat.id === activeId;
                return (
                  <div className="group flex items-center gap-1" key={chat.id}>
                    <button
                      type="button"
                      className={`flex flex-1 min-w-0 items-center gap-2.5 rounded-xl border px-2.5 py-2.5 text-left transition-colors ${
                        isActive
                          ? 'border-[#243254] bg-[#161f38] text-white'
                          : 'border-transparent text-slate-300 hover:bg-[#111a31] hover:text-white'
                      }`}
                      onClick={() => onSelect(chat.id)}
                      title={chat.title}
                    >
                      {isActive ? (
                        <span className="h-4 w-1.5 shrink-0 rounded-full bg-[#8b5cf6]" aria-hidden="true" />
                      ) : (
                        <svg
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                      )}
                      <span className={`flex-1 truncate text-[13px] ${isActive ? 'font-semibold text-slate-100' : 'text-slate-300'}`}>
                        {chat.title}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-slate-400">
                        {getTimeLabel(chat.updatedAt)}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="shrink-0 rounded-lg p-1.5 text-slate-400 opacity-0 transition-all hover:bg-rose-500/10 hover:text-rose-400 group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100"
                      aria-label={`Delete chat: ${chat.title}`}
                      title="Delete chat"
                      onClick={() => {
                        if (window.confirm(`Delete "${chat.title}"? This cannot be undone.`)) {
                          onDeleteChat(chat.id);
                        }
                      }}
                    >
                      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 6h18" />
                        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center gap-2.5 rounded-2xl border border-[#1d2945] bg-[#0d1529] p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-xs font-bold text-white">
          {(user?.username || 'Guest').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold text-slate-100">
            {user?.username || 'Guest'}
          </div>
          <div className="truncate font-mono text-[11px] text-slate-400">
            {user?.email || 'Not signed in'}
          </div>
        </div>
        <button
          className="shrink-0 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-[#172241] hover:text-slate-100"
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>

      {logoutError && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-2.5 py-2 text-xs text-rose-200" role="alert">
          {logoutError}
        </div>
      )}
    </aside>
  );
}
