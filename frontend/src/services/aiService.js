import { api } from './api.js';
// Planned: POST /api/ai/generate, /api/ai/analyze, /api/ai/summarize
export const generateContent = (payload) => api.post('/api/ai/generate', payload).then((r) => r.data);
export const analyzeContent = (payload) => api.post('/api/ai/analyze', payload).then((r) => r.data);
export const summarizeContent = (payload) => api.post('/api/ai/summarize', payload).then((r) => r.data);
