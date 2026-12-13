import { apiFetch } from "./api";

export async function uploadFile(file) {
  if (!file || file.size === 0) {
    throw new Error('This file is empty. Choose a PDF that contains data and try again.');
  }

  const formData = new FormData();
  formData.append('document', file);

  const response = await apiFetch('/upload', {
    method: 'POST',
    body: formData,
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Upload failed (${response.status})`);
  }

  return result;
}

export async function getDocument() {
  const response = await apiFetch('/files');
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Could not load documents (${response.status})`);
  }

  return (result.files || []).map((file) => ({
    id: file._id,
    name: file.originalName,
    type: (file.fileType || file.originalName.split('.').pop()).toUpperCase(),
    size: formatSize(file.fileSize),
    sizeBytes: Number(file.fileSize) || 0,
    chunkCount: Number(file.chunkedTextLength) || 0,
    meta: `${Number(file.chunkedTextLength) || 0} chunks`,
    status: 'Indexed',
    checked: true,
  }));
}

export async function askQuestion(question) {
  const response = await apiFetch('/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Could not get an answer (${response.status})`);
  }
  if (typeof result.answer !== 'string' || !result.answer.trim()) {
    throw new Error('The AI returned an empty answer.');
  }

  return result.answer;
}

export const deleteDocument = async (id) => {
  const response = await apiFetch(`/files/${id}`, {
    method: 'DELETE',
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Could not delete document (${response.status})`);
  }

  return result;
}

function formatSize(bytes = 0) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}