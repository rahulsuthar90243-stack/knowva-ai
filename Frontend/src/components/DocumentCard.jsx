import { useState } from 'react';
import { deleteDocument as deleteDocumentRequest } from '../services/documentService.js';

const TYPE_STYLES = {
  PDF: {
    iconBg: 'bg-[#8b1e24] text-red-100',
    badge: 'bg-[#6b181d]/80 text-red-300',
  },
  DOCX: {
    iconBg: 'bg-[#1d4ed8] text-blue-100',
    badge: 'bg-[#1e40af] text-blue-100',
  },
  TXT: {
    iconBg: 'bg-[#1e293b] text-slate-200 border border-slate-700/80',
    badge: 'bg-[#1c2538] text-slate-300 border border-slate-700/70',
  },
};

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

  const typeStyle = TYPE_STYLES[doc.type] || TYPE_STYLES.TXT;
  const isIndexed = doc.status === 'Indexed';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[#1e2a47] bg-[#0e172c] p-3.5 transition-colors hover:border-[#324570] hover:bg-[#121d37]">
      <div className="flex items-start gap-2.5">
        <button
          className={`mt-2 flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors ${
            doc.checked
              ? 'bg-slate-100 text-slate-900'
              : 'border border-slate-500/80 bg-transparent hover:border-slate-300'
          }`}
          onClick={() => onToggle(doc.id)}
          aria-label={`Scope ${doc.name}`}
        >
          {doc.checked && (
            <svg className="h-2.5 w-2.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
            </svg>
          )}
        </button>

        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${typeStyle.iconBg}`}>
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M8 13h8" />
            <path d="M8 17h5" />
          </svg>
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold leading-snug text-slate-100">
            {doc.name}
          </div>
          <div className="mt-0.5 font-mono text-[11.5px] text-slate-400">
            {doc.size} · {doc.meta}
          </div>
        </div>

        {isIndexed && (
          <button
            className="shrink-0 rounded-md p-1 text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-50"
            onClick={handleDelete}
            disabled={deleting}
            aria-label={`Delete ${doc.name}`}
          >
            {deleting ? (
              <span className="font-mono text-xs">…</span>
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              </svg>
            )}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between">
        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${typeStyle.badge}`}>
          {doc.type}
        </span>
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${isIndexed ? 'text-emerald-400' : 'text-amber-400'}`}>
          <i
            className={`h-2 w-2 rounded-full ${
              isIndexed
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
                : 'bg-amber-400'
            }`}
          />
          {doc.status}
        </span>
      </div>

      {deleteError && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-2.5 py-1.5 text-xs text-rose-200" role="alert">
          {deleteError}
        </p>
      )}
    </div>
  );
}
