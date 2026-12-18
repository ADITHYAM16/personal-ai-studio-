import { api } from './api.js';

export const pingBackend = () => api.get('/api/health', { timeout: 4000 }).then((r) => r.data);
export const fetchProjects = (page = 1, pageSize = 50) =>
  api.get('/api/projects', { params: { page, page_size: pageSize } }).then((r) => r.data);
export const createRemoteProject = (payload) => api.post('/api/projects', payload).then((r) => r.data);
export const updateRemoteProject = (id, payload) => api.patch(`/api/projects/${id}`, payload).then((r) => r.data);
export const deleteRemoteProject = (id) => api.delete(`/api/projects/${id}`).then((r) => r.data);
