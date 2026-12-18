import { api } from './api.js';

export const fetchTemplates = () => api.get('/api/templates').then((r) => r.data);
export const createTemplate = (payload) => api.post('/api/templates', payload).then((r) => r.data);
