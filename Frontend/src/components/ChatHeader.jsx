export default function ChatHeader({ title, docCount, mobileView, onMobileViewChange, onMenuClick }) {
  return (
    <>
      <header className="chat-header">
        <button className="mobile-menu-button" onClick={onMenuClick} aria-label="Open chat history">&#9776;</button>
        <div>
          <h1>{mobileView === 'documents' ? 'Documents' : title}</h1>
          <p className="muted small">
            {mobileView === 'documents' ? `${docCount} files in your workspace` : `Grounded in ${docCount} active workspace documents`}
          </p>
        </div>
        <span className="pill mono"><i className="dot green" /> Knowva-RAG v2.4</span>
      </header>
      <nav className="mobile-tabs" aria-label="Workspace views">
        <button
          className={mobileView === 'chat' ? 'active' : ''}
          aria-current={mobileView === 'chat' ? 'page' : undefined}
          onClick={() => onMobileViewChange('chat')}
        >
          AI Chat
        </button>
        <button
          className={mobileView === 'documents' ? 'active' : ''}
          aria-current={mobileView === 'documents' ? 'page' : undefined}
          onClick={() => onMobileViewChange('documents')}
        >
          Documents ({docCount})
        </button>
      </nav>
    </>
  );
}
