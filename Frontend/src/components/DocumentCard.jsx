import { useState } from 'react';
import { deleteDocument as deleteDocumentRequest } from '../services/documentService.js';

export default function DocumentCard({ doc, onToggle, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteDocumentRequest(doc.id);
      onDelete?.(doc.id);
    } catch (error) {
      setDeleteError(error.message || 'Could not delete document.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="doc-card">
      <div className="doc-top">
        <button
          className={`check ${doc.checked ? 'on' : ''}`}
          onClick={() => onToggle(doc.id)}
          aria-label={`Scope ${doc.name}`}
        >
          {doc.checked && '✓'}
        </button>
        <div className="doc-info">
          <div className="doc-name">{doc.name}</div>
          <div className="mono muted small">{doc.size} · {doc.meta}</div>
        </div>
        {doc.status === 'Indexed' && (
          <button
            className="icon-btn"
            onClick={handleDelete}
            disabled={deleting}
            aria-label={`Delete ${doc.name}`}
          >
            {deleting ? '…' : '🗑'}
          </button>
        )}
      </div>
      <div className="doc-bottom">
        <span className={`tag tag-${doc.type.toLowerCase()}`}>{doc.type}</span>
        <span className={`status ${doc.status === 'Indexed' ? 'green-text' : 'amber-text'}`}>
          <i className={`dot ${doc.status === 'Indexed' ? 'green' : 'amber'}`} /> {doc.status}
        </span>
      </div>
      {deleteError && <p className="upload-message error" role="alert">{deleteError}</p>}
    </div>
  );
}
