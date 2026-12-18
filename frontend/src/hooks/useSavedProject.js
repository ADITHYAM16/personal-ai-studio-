import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext.jsx';
import { errMsg } from '../services/api.js';

// Loads ?id=<project> and saves drafts to Supabase via /api/projects.
export default function useSavedProject(type) {
  const { projects, addProject, updateProject } = useApp();
  const [sp, setSp] = useSearchParams();
  const id = sp.get('id');
  const existing = projects.find((p) => p.id === id && p.type === type);

  const save = async (data) => {
    try {
      if (existing) {
        const updated = await updateProject(existing.id, data);
        toast.success('Draft saved to Supabase');
        return updated;
      }
      const created = await addProject({ type, ...data });
      setSp({ id: created.id }, { replace: true });
      toast.success('Draft saved to Supabase');
      return created;
    } catch (e) {
      toast.error(errMsg(e));
      return null;
    }
  };

  return { id, existing, save };
}
