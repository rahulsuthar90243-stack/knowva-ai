import { useRef, useState } from 'react';
import DocumentCard from './DocumentCard';
import { uploadFile } from '../services/documentService';

const FILTERS = ['All', 'PDF', 'DOCX', 'TXT'];
const ACCEPTED_EXTENSIONS = ['pdf', 'docx', 'txt'];
const MAX_FILE_SIZE = 50 * 1024 * 1024;

export default function DocumentLibrary({ docs, loading, loadError, onRefresh, onToggle, onDelete, onUploadComplete }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const fileInput = useRef(null);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length || uploading) return;
    setUploadMessage('');

    const invalid = files.find((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase();
      return !ACCEPTED_EXTENSIONS.includes(extension) || file.size > MAX_FILE_SIZE;
    });
    if (invalid) {
      const extension = invalid.name.split('.').pop()?.toLowerCase();
      setUploadMessage(!ACCEPTED_EXTENSIONS.includes(extension)
        ? `${invalid.name}: PDF, DOCX, or TXT files only.`
        : `${invalid.name}: file must be 50 MB or smaller.`);
      return;
    }

    setUploading(true);
    let uploadedCount = 0;
    const failures = [];
    for (const file of files) {
      try {
        const result = await uploadFile(file);
        await onUploadComplete(result);
        uploadedCount += 1;
      } catch (error) {
        failures.push(`${file.name}: ${error.message || 'upload failed'}`);
      }
    }
    const successText = uploadedCount
      ? `${uploadedCount} document${uploadedCount === 1 ? '' : 's'} uploaded successfully.`
      : '';
    setUploadMessage([successText, ...failures].filter(Boolean).join(' ')
      || 'Upload failed. Check that the API server is running.');
    setUploading(false);
    if (fileInput.current) fileInput.current.value = '';
  };

  const visible = docs.filter(
    (d) => (filter === 'All' || d.type === filter) && d.name.toLowerCase().includes(query.toLowerCase())
  );
  const usedBytes = docs.reduce((total, doc) => total + (Number(doc.sizeBytes) || 0), 0);
  const indexedChunks = docs.reduce((total, doc) => total + (Number(doc.chunkCount) || 0), 0);
  const usedStorage = usedBytes >= 1024 * 1024
    ? `${(usedBytes / (1024 * 1024)).toFixed(1)} MB`
    : usedBytes > 0
      ? `${Math.max(1, Math.round(usedBytes / 1024))} KB`
      : '0 MB';
  const storagePercent = docs.length > 0 ? 100 : 0;

  return (
    <aside className="library flex flex-col gap-3.5 bg-[#080d1b] border-l border-[#1c2640] px-4 py-5 overflow-hidden min-w-0">
      <h2 className="flex items-center gap-2.5 text-[17px] font-bold tracking-tight text-slate-100">
        Document Library
        <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#7c3aed] text-[11px] font-bold text-white">
          {docs.length}
        </span>
      </h2>

      {loadError && (
        <p className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-200" role="alert">
          {loadError}{' '}
          <button className="ml-1 font-semibold text-violet-300 underline hover:text-violet-200" onClick={onRefresh}>
            Retry
          </button>
        </p>
      )}

      <div
        className={`upload flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-4 py-6 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
          dragging
            ? 'border-violet-400 bg-[#172246] ring-2 ring-violet-500/30'
            : 'border-[#2f3d60] bg-[#0c1326]/90 hover:border-[#7c3aed] hover:bg-[#111b36]'
        } ${uploading ? 'cursor-progress opacity-80' : 'cursor-pointer'}`}
        role="button"
        tabIndex={0}
        aria-label="Choose PDF, DOCX, or TXT documents to upload"
        onClick={() => !uploading && fileInput.current?.click()}
        onKeyDown={(event) => {
          if (!uploading && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            fileInput.current?.click();
          }
        }}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
        onDrop={(event) => { event.preventDefault(); setDragging(false); uploadFiles(event.dataTransfer.files); }}
      >
        <input
          ref={fileInput}
          className="hidden"
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple
          onChange={(event) => uploadFiles(event.target.files)}
        />
        <div className="upload-icon mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-[#192242] text-violet-400">
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 16V8" />
            <path d="m9 11 3-3 3 3" />
            <path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" />
          </svg>
        </div>
        <b className="text-sm font-semibold text-slate-100">
          {uploading ? 'Uploading documents…' : 'Upload Documents'}
        </b>
        <span className="text-xs text-slate-400">Drop PDF, DOCX, or TXT files up to 50 MB</span>
      </div>

      {uploadMessage && (
        <p
          className={`-mt-1 rounded-lg border px-2.5 py-2 text-xs leading-relaxed ${
            uploadMessage.includes('successfully')
              ? 'border-emerald-500/30 bg-emerald-950/40 text-emerald-300'
              : 'border-rose-500/30 bg-rose-950/40 text-rose-200'
          }`}
          role="status"
        >
          {uploadMessage}
        </p>
      )}

      <div className="search relative flex-none">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          className="w-full rounded-xl border border-[#1f2b48] bg-[#0e162b] py-2.5 pl-9 pr-3 text-[13px] text-slate-100 placeholder:text-slate-400 focus:border-[#7c3aed] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/25"
          placeholder="Filter by filename..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="filters flex flex-wrap gap-1.5">
        {FILTERS.map((f) => {
          const count = f === 'All' ? docs.length : docs.filter((d) => d.type === f).length;
          const active = filter === f;
          return (
            <button
              key={f}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                active
                  ? 'border-[#7c3aed] bg-[#7c3aed] font-semibold text-white shadow-sm shadow-violet-950/50'
                  : 'border-[#223050] bg-[#111a31] font-medium text-slate-300 hover:border-[#4b3d8f] hover:text-white'
              }`}
              onClick={() => setFilter(f)}
            >
              {f} ({count})
            </button>
          );
        })}
      </div>

      <div className="doc-list flex flex-1 flex-col gap-2.5 overflow-y-auto pr-0.5 [scrollbar-color:#293957_transparent]">
        {loading && <p className="text-xs text-slate-400">Loading documents…</p>}
        {!loading && !loadError && visible.length === 0 && (
          <p className="text-xs text-slate-400">No uploaded documents yet.</p>
        )}
        {visible.map((d) => (
          <DocumentCard key={d.id} doc={d} onToggle={onToggle} onDelete={onDelete} />
        ))}
      </div>

      <div className="storage mt-auto flex flex-col gap-2 rounded-xl border border-[#1d2945] bg-[#0a1020] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <b className="text-xs font-semibold text-slate-100">Knowledge Base Storage</b>
          <span className="font-mono text-xs text-slate-400">{usedStorage} used</span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#1b2744]"
          aria-label={`${usedStorage} of uploaded document storage used`}
        >
          <div
            className={`h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] transition-all duration-300 ${
              storagePercent > 0 ? 'min-w-[5px]' : ''
            }`}
            style={{ width: `${storagePercent}%` }}
          />
        </div>
        <span className="font-mono text-[11.5px] text-slate-400">
          {indexedChunks} vector chunk{indexedChunks === 1 ? '' : 's'} indexed
        </span>
      </div>
    </aside>
  );
}
