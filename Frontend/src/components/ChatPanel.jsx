import { useEffect, useState } from 'react';
import ChatHeader from './ChatHeader';
import { UserMessage, AIMessage } from './ChatMessage';
import ChatInput from './ChatInput';
import { askQuestion } from '../services/documentService';
import { getChat, saveChatMessages } from '../services/chatService';

export default function ChatPanel({
  chatId,
  title,
  scopedCount,
  historyUnavailable,
  onSaved,
  mobileView,
  onMobileViewChange,
  onMenuClick,
}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(Boolean(chatId));
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      setLoadingHistory(false);
      return undefined;
    }
    let cancelled = false;
    setMessages([]);
    setHistoryError('');
    setLoadingHistory(true);
    getChat(chatId)
      .then((chat) => { if (!cancelled) setMessages(chat.messages); })
      .catch((error) => { if (!cancelled) setHistoryError(error.message || 'Could not load this chat.'); })
      .finally(() => { if (!cancelled) setLoadingHistory(false); });
    return () => { cancelled = true; };
  }, [chatId]);

  const send = async (question) => {
    if (loading) return;
    setMessages((current) => [...current, { role: 'user', text: question }]);
    setLoading(true);
    let userSaveError = '';
    if (chatId) {
      try {
        await saveChatMessages(chatId, [{ role: 'user', text: question }]);
        await onSaved();
      } catch (error) {
        userSaveError = error.message || 'Could not save the question to chat history.';
      }
    }

    try {
      const answer = await askQuestion(question);
      setMessages((current) => [...current, { role: 'ai', text: answer }]);
      if (chatId) {
        try {
          await saveChatMessages(chatId, [{ role: 'ai', text: answer }]);
          await onSaved();
        } catch (error) {
          setMessages((current) => [...current, {
            role: 'error',
            text: `Answer received, but it could not be saved: ${error.message || 'history service unavailable'}`,
          }]);
        }
      }
    } catch (error) {
      setMessages((current) => [...current, {
        role: 'error',
        text: error.message || 'Could not connect to the AI service. Check that the backend is running.',
      }]);
    }

    if (userSaveError) {
      setMessages((current) => [...current, { role: 'error', text: `Chat history save failed: ${userSaveError}` }]);
    }
    setLoading(false);
  };

  return (
    <main className="chat flex min-h-0 min-w-0 flex-col bg-[#070c1a]">
      <ChatHeader
        title={title || 'Document Q&A'}
        docCount={scopedCount}
        mobileView={mobileView}
        onMobileViewChange={onMobileViewChange}
        onMenuClick={onMenuClick}
      />
      <div
        className="messages flex flex-1 min-h-0 flex-col gap-6 overflow-y-auto overscroll-contain px-8 py-7 [scrollbar-color:#293957_transparent] max-md:px-3.5 max-md:py-4"
        aria-live="polite"
        aria-hidden={mobileView === 'documents'}
      >
        {loadingHistory ? (
          <p className="text-center text-xs text-slate-400">Loading chat...</p>
        ) : historyError ? (
          <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-200" role="alert">
            {historyError}
          </p>
        ) : messages.length === 0 ? (
          <div className="m-auto flex max-w-md flex-col items-center gap-3 px-6 py-8 text-center">
            <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#2c345a] bg-[#171d36] text-xl text-violet-400 shadow-[0_0_32px_rgba(124,58,237,0.28)]">
              ✦
            </div>
            <h2 className="text-xl font-bold tracking-tight text-slate-100">Ask your documents</h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Ask a question about your uploaded files. Knowva will answer using indexed document content.
            </p>
            {scopedCount === 0 && (
              <span className="text-xs text-slate-500">Upload and index a document to get started.</span>
            )}
            {historyUnavailable && (
              <span className="text-xs text-amber-400">
                Chat history is unavailable; answers will not be saved until the backend is restarted.
              </span>
            )}
          </div>
        ) : (
          messages.map((message, index) => (
            message.role === 'user'
              ? <UserMessage key={index} text={message.text} />
              : <AIMessage key={index} text={message.text} error={message.role === 'error'} />
          ))
        )}
        {loading && <AIMessage text="Searching your documents..." pending />}
      </div>
      <div className="chat-composer" aria-hidden={mobileView === 'documents'}>
        <ChatInput scopedCount={scopedCount} onSend={send} loading={loading} disabled={scopedCount === 0} />
      </div>
    </main>
  );
}
