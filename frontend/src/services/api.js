import axios from 'axios';
import { getAccessToken } from './supabaseClient.js';

// Base URL comes from env. No API keys live in the frontend; AI calls happen only in the FastAPI backend.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 120000,
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const errMsg = (e) =>
  e?.response?.data?.detail ||
  (e?.code === 'ERR_NETWORK'
    ? `Backend not reachable at ${api.defaults.baseURL}. Start the FastAPI server to enable this action.`
    : e?.message || 'Request failed');

export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
