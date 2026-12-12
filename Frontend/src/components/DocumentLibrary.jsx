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
    <aside className="library">
      <h2>Document Library <span className="count">{docs.length}</span></h2>

      {loadError && <p className="upload-message error" role="alert">{loadError} <button onClick={onRefresh}>Retry</button></p>}

      <div
        className={`upload ${dragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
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
          className="upload-input"
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple
          onChange={(event) => uploadFiles(event.target.files)}
        />
        <div className="upload-icon">☁</div>
        <b>{uploading ? 'Uploading documents…' : 'Upload Documents'}</b>
        <span className="muted small">Drop PDF, DOCX, or TXT files up to 50 MB</span>
      </div>
      {uploadMessage && (
        <p className={`upload-message ${uploadMessage.includes('successfully') ? 'success' : 'error'}`} role="status">
          {uploadMessage}
        </p>
      )}

      <input
        className="search"
        placeholder="⌕  Filter by filename..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="filters">
        {FILTERS.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      <div className="doc-list">
        {loading && <p className="muted small">Loading documents…</p>}
        {!loading && !loadError && visible.length === 0 && <p className="muted small">No uploaded documents yet.</p>}
        {visible.map((d) => <DocumentCard key={d.id} doc={d} onToggle={onToggle} onDelete={onDelete}  />)}
      </div>

      <div className="storage">
        <div className="storage-row">
          <b className="small">Knowledge Base Storage</b>
          <span className="mono muted small">{usedStorage} used</span>
        </div>
        <div className="bar" aria-label={`${usedStorage} of uploaded document storage used`}>
          <div className="bar-fill" style={{ width: `${storagePercent}%` }} />
        </div>
        <span className="mono muted small">
          {indexedChunks} vector chunk{indexedChunks === 1 ? '' : 's'} indexed
        </span>
      </div>
    </aside>
  );
}
