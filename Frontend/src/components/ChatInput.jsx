import { useState } from 'react';

export default function ChatInput({ scopedCount, onSend, loading = false, disabled = false }) {
  const [value, setValue] = useState('');
  const submit = () => {
    if (!value.trim() || loading || disabled) return;
    onSend(value.trim());
    setValue('');
  };

  return (
    <div className="chat-input-wrap">
      <div className="chat-input">
        <textarea
          rows={2}
          value={value}
          placeholder={disabled ? 'Upload a document before asking a question…' : 'Ask a question about your uploaded documents…'}
          disabled={disabled || loading}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit(); }
          }}
        />
        <div className="input-row">
          <div className="muted small">
            <span>⌁ Attach</span>
            <span className="mono scoped">{scopedCount} documents available</span>
          </div>
          <button className="btn-primary" onClick={submit} disabled={disabled || loading || !value.trim()}>
            {loading ? 'Thinking…' : 'Ask Knowva ➤'}
          </button>
        </div>
      </div>
      <p className="muted small center">Answers are generated from your indexed document content.</p>
    </div>
  );
}
