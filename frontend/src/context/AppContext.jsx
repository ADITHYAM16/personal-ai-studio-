import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../services/api.js';
import { supabase } from '../services/supabaseClient.js';
import {
  fetchProjects,
  createRemoteProject,
  updateRemoteProject,
  deleteRemoteProject,
} from '../services/projectService.js';
import { listDocuments } from '../services/documentService.js';
import { fetchGenerations } from '../services/generationService.js';

const S_KEY = 'pas.settings.v1';
export const defaultSettings = {
  name: 'Alex Morgan',
  language: 'English',
  font: 'Calibri',
  fontSize: 12,
  pageSize: 'A4',
  theme: 'Light',
  provider: 'Gemini',
  model: 'gemini-3.5-flash-lite',
  autosave: true,
  retention: 'Keep until deleted',
};

const loadSettings = () => {
  try {
    const v = localStorage.getItem(S_KEY);
    return v ? JSON.parse(v) : {};
  } catch {
    return {};
  }
};

const encodeDescription = (data) =>
  JSON.stringify({
    content: data.content || '',
    slides: data.slides || [],
    theme: data.theme || '',
    settings: data.settings || null,
    prompt: data.prompt || '',
    generated: Boolean(data.generated),
  });

const decodeProject = (row) => {
  let parsed = {};
  if (row.description) {
    try {
      const candidate = JSON.parse(row.description);
      if (candidate && typeof candidate === 'object') parsed = candidate;
    } catch {
      parsed = { content: row.description };
    }
  }
  const type = ['word', 'pdf', 'ppt', 'writer'].includes(row.project_type)
    ? row.project_type
    : 'word';
  return {
    id: row.id,
    user_id: row.user_id,
    type,
    title: row.name,
    content: parsed.content || '',
    slides: parsed.slides || [],
    theme: parsed.theme || '',
    settings: parsed.settings || null,
    prompt: parsed.prompt || '',
    generated: Boolean(parsed.generated),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));
  const [projects, setProjects] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [generations, setGenerations] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [settings, setSettings] = useState(() => ({ ...defaultSettings, ...loadSettings() }));

  useEffect(() => {
    try {
      localStorage.setItem(S_KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [settings]);

  const refreshData = useCallback(async () => {
    if (!authUser) {
      setProjects([]);
      setDocuments([]);
      setGenerations([]);
      return;
    }
    setDataLoading(true);
    try {
      const [pRes, dRes, gRes] = await Promise.allSettled([
        fetchProjects(1, 100),
        listDocuments(1, 100),
        fetchGenerations(1, 50),
      ]);
      if (pRes.status === 'fulfilled') {
        setProjects((pRes.value?.items || []).map(decodeProject));
      }
      if (dRes.status === 'fulfilled') {
        setDocuments(dRes.value?.items || []);
      }
      if (gRes.status === 'fulfilled') {
        setGenerations(gRes.value?.items || []);
      }
    } finally {
      setDataLoading(false);
    }
  }, [authUser]);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    const ensureSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.user) {
        setAuthUser(data.session.user);
        setAuthLoading(false);
        return;
      }
      try {
        const res = await api.post('/api/auth/session');
        if (res.data?.access_token && res.data?.refresh_token) {
          const { data: setRes } = await supabase.auth.setSession({
            access_token: res.data.access_token,
            refresh_token: res.data.refresh_token,
          });
          setAuthUser(setRes?.user || setRes?.session?.user || res.data.user || null);
        }
      } catch {
        /* backend may be offline */
      } finally {
        setAuthLoading(false);
      }
    };
    ensureSession();
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthUser(session?.user || null);
      setAuthLoading(false);
    });
    return () => sub?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addProject = useCallback(async (data) => {
    const payload = {
      name: data.title || 'Untitled project',
      project_type: data.type || 'word',
      description: encodeDescription(data),
    };
    const created = await createRemoteProject(payload);
    const mapped = decodeProject(created);
    setProjects((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const updateProject = useCallback(async (id, data) => {
    const current = projects.find((p) => p.id === id) || {};
    const merged = { ...current, ...data };
    const payload = {
      ...(data.title !== undefined ? { name: data.title } : {}),
      ...(data.type !== undefined ? { project_type: data.type } : {}),
      description: encodeDescription(merged),
    };
    const updated = await updateRemoteProject(id, payload);
    const mapped = decodeProject(updated);
    setProjects((prev) => prev.map((p) => (p.id === id ? mapped : p)));
    return mapped;
  }, [projects]);

  const deleteProject = useCallback(async (id) => {
    await deleteRemoteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const resetData = useCallback(() => {
    setProjects([]);
    setDocuments([]);
    setGenerations([]);
  }, []);

  const restoreSamples = useCallback(() => {}, []);

  return (
    <Ctx.Provider
      value={{
        authUser,
        authLoading,
        dataLoading,
        projects,
        documents,
        generations,
        refreshData,
        addProject,
        updateProject,
        deleteProject,
        resetData,
        restoreSamples,
        settings,
        setSettings,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
