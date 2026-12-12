import ReactMarkdown from 'react-markdown';

export function UserMessage({ text }) {
  return <div className="user-msg">{text}</div>;
}

export function AIMessage({ text, error = false, pending = false }) {
  return (
    <div className={`ai-msg ${error ? 'ai-error' : ''}`}>
      <div className="ai-avatar">✦</div>
      <div className="ai-body">
        <div className="ai-head"><b>Knowva AI</b></div>
        {pending ? <p className="muted">{text}</p> : <ReactMarkdown>{text}</ReactMarkdown>}
      </div>
    </div>
  );
}
