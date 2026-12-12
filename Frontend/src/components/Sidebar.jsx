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
    <aside className={`sidebar ${isOpen ? 'mobile-open' : ''}`} aria-label="Chat history">
      <div className="mobile-sidebar-header">
        <b>Chat history</b>
        <button className="mobile-close-button" onClick={onClose} aria-label="Close chat history">×</button>
        
      </div>
      <div className="brand">
        <div className="brand-logo icon">
          <img src={knowvaLogo} alt="Knowva AI logo" />
        </div>
        <div>
          <div className="brand-name">Knowva AI</div>
          <div className="mono muted small">Pro Workspace</div>
        </div>
      </div>

      <button className="btn-primary wide" onClick={onNewChat}>&#43; New Chat</button>
      {historyError && <div className="history-error" role="alert">{historyError} <button onClick={onRetry}>Retry</button></div>}

      {Object.entries(groups).map(([group, groupChats]) => (
        <div key={group}>
          <div className="group-label">{group}</div>
          {groupChats.map((chat) => (
            <div className="chat-item-row" key={chat.id}>
              <button
                type="button"
                className={`chat-item ${chat.id === activeId ? 'active' : ''}`}
                onClick={() => onSelect(chat.id)}
                title={chat.title}
              >
                <span className="chat-icon">&#9645;</span>
                <span className="chat-title">{chat.title}</span>
                <span className="mono muted small">{getTimeLabel(chat.updatedAt)}</span>
              </button>
              <button
                type="button"
                className="chat-delete-button"
                aria-label={`Delete chat: ${chat.title}`}
                title="Delete chat"
                onClick={() => {
                  if (window.confirm(`Delete "${chat.title}"? This cannot be undone.`)) {
                    onDeleteChat(chat.id);
                  }
                }}
              >
                &#128465;
              </button>
            </div>
          ))}
        </div>
      ))}

      <div className="user-box">
        <div className="avatar">{(user?.username || 'Guest').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div>
        <div className="user-info">
          <div className="user-name">{user?.username || 'Guest'}</div>
          <div className="mono muted small">{user?.email || 'Not signed in'}</div>
        </div>
        <button className="logout-button" type="button" onClick={onLogout} aria-label="Log out" title="Log out">Log out</button>
      </div>
      {logoutError && <div className="history-error" role="alert">{logoutError}</div>}
    </aside>
  );
}
