import { api } from './api.js';

export const uploadFiles = (files, projectId = null) => {
  const fd = new FormData();
  files.forEach((f) => fd.append('files', f));
  if (projectId) fd.append('project_id', projectId);
  return api.post('/api/uploads', fd).then((r) => r.data);
};

export const listUploads = (page = 1, pageSize = 20) =>
  api.get('/api/uploads', { params: { page, page_size: pageSize } }).then((r) => r.data);

export const deleteUpload = (id) => api.delete(`/api/uploads/${id}`).then((r) => r.data);
