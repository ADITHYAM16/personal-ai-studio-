import { api } from './api.js';

export const fetchGenerations = (page = 1, pageSize = 20) =>
  api.get('/api/generations', { params: { page, page_size: pageSize } }).then((r) => r.data);
