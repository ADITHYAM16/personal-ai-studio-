import { api, saveBlob } from './api.js';

const downloadFromResponse = (res, fallbackName) => {
  const cd = res.headers['content-disposition'] || '';
  const name = (cd.match(/filename="?([^";]+)"?/) || [])[1] || fallbackName;
  saveBlob(res.data, name);
  return res.headers['x-document-id'] || null;
};

const postExport = async (url, payload, fallbackName) => {
  const res = await api.post(url, payload, { responseType: 'blob' });
  return downloadFromResponse(res, fallbackName);
};

export const exportWord = (p) => postExport('/api/documents/word', p, `${p.title || 'document'}.docx`);
export const exportPdf = (p) => postExport('/api/documents/pdf', p, `${p.title || 'document'}.pdf`);
export const exportPpt = (p) => postExport('/api/presentations/ppt', p, `${p.title || 'presentation'}.pptx`);

export const listDocuments = (page = 1, pageSize = 50, projectId = null) =>
  api.get('/api/documents', {
    params: { page, page_size: pageSize, ...(projectId ? { project_id: projectId } : {}) },
  }).then((r) => r.data);

export const getDocument = (id) => api.get(`/api/documents/${id}`).then((r) => r.data);
export const deleteDocument = (id) => api.delete(`/api/documents/${id}`).then((r) => r.data);

export const downloadById = async (id, fallbackName = 'document') => {
  const res = await api.get(`/api/download/${id}`, { responseType: 'blob' });
  return downloadFromResponse(res, fallbackName);
};

export const getSignedDownloadUrl = (id) =>
  api.get(`/api/download/${id}`, { params: { mode: 'url' } }).then((r) => r.data);
