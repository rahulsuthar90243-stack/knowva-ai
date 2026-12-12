import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatPanel from './components/ChatPanel';
import DocumentLibrary from './components/DocumentLibrary';
import { getDocument } from './services/documentService';
import { createChat, deleteChat, getChatHistory } from './services/chatService';
import { getUserProfile, logoutUser } from './services/userService';
import Register from './pages/signup.page.jsx';
import './index.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    getUserProfile()
      .then((profile) => setUser(profile.user || profile))
      .catch(() => setUser(null))
      .finally(() => setCheckingSession(false));
  }, []);

  const handleLogout = async () => {
    setLogoutError('');
    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      setLogoutError(error.message || 'Could not log out. Please try again.');
    }
  };

  if (checkingSession) {
    return <div className="auth-loading" role="status">Checking your account…</div>;
  }

  if (!user) {
    return <Register onAuthenticated={setUser} />;
  }

  return <WorkspaceApp user={user} onLogout={handleLogout} logoutError={logoutError} />;
}

function WorkspaceApp({ user, onLogout, logoutError }) {
  const [docs, setDocs] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState('');
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState('');
  const [chatHistoryError, setChatHistoryError] = useState('');
  const [mobileView, setMobileView] = useState('chat');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const refreshDocuments = useCallback(async () => {
    setDocumentsError('');
    try {
      setDocs(await getDocument());
    } catch (error) {
      setDocumentsError(error.message || 'Could not load documents.');
    } finally {
      setDocumentsLoading(false);
    }
  }, []);

  useEffect(() => { refreshDocuments(); }, [refreshDocuments]);

  const refreshChatHistory = useCallback(async () => {
    setChatHistoryError('');
    try {
      let history = await getChatHistory();
      if (history.length === 0) {
        const firstChat = await createChat();
        history = [firstChat];
      }
      setChats(history);
      setActiveChatId((currentId) => currentId && history.some((chat) => chat.id === currentId)
        ? currentId
        : history[0].id);
    } catch (error) {
      setChatHistoryError(error.message || 'Could not load chat history.');
    }
  }, []);

  useEffect(() => { refreshChatHistory(); }, [refreshChatHistory]);

  const startNewChat = async () => {
    try {
      setChatHistoryError('');
      const chat = await createChat();
      setChats((current) => [chat, ...current]);
      setActiveChatId(chat.id);
      setMobileView('chat');
      setSidebarOpen(false);
    } catch (error) {
      setChatHistoryError(error.message || 'Could not create a new chat.');
    }
  };

  const handleDeleteChat = async (id) => {
    try {
      setChatHistoryError('');
      await deleteChat(id);
      const remainingChats = chats.filter((chat) => chat.id !== id);
      setChats(remainingChats);
      if (activeChatId === id) {
        setActiveChatId(remainingChats[0]?.id || '');
      }
      if (remainingChats.length === 0) {
        const firstChat = await createChat();
        setChats([firstChat]);
        setActiveChatId(firstChat.id);
      }
    } catch (error) {
      setChatHistoryError(error.message || 'Could not delete this chat.');
    }
  };

  const selectChat = (id) => {
    setActiveChatId(id);
    setMobileView('chat');
    setSidebarOpen(false);
  };

  const toggle = (id) => setDocs((d) => d.map((x) => (x.id === id ? { ...x, checked: !x.checked } : x)));
  const remove = (id) => setDocs((d) => d.filter((x) => x.id !== id));
  const addUploadedDocument = () => refreshDocuments();
  return (
    <div className={`app mobile-view-${mobileView}`}>
      <Sidebar
        chats={chats}
        user={user}
        onLogout={onLogout}
        logoutError={logoutError}
        activeId={activeChatId}
        onSelect={selectChat}
        onNewChat={startNewChat}
        onDeleteChat={handleDeleteChat}
        historyError={chatHistoryError}
        onRetry={refreshChatHistory}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close chat history" onClick={() => setSidebarOpen(false)} />}
      <ChatPanel
        key={activeChatId}
        chatId={activeChatId}
        title={chats.find((chat) => chat.id === activeChatId)?.title || 'Document Q&A'}
        scopedCount={docs.length}
        historyUnavailable={Boolean(chatHistoryError)}
        onSaved={refreshChatHistory}
        mobileView={mobileView}
        onMobileViewChange={setMobileView}
        onMenuClick={() => setSidebarOpen(true)}
      />
      <DocumentLibrary docs={docs} loading={documentsLoading} loadError={documentsError} onRefresh={refreshDocuments} onToggle={toggle} onDelete={remove} onUploadComplete={addUploadedDocument} />
    </div>
  );
}
