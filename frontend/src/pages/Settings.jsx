import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { Select, Field, Toggle } from '../components/common/Fields.jsx';
import Modal from '../components/common/Modal.jsx';
import { useApp, defaultSettings } from '../context/AppContext.jsx';
import { PAGE_SIZES, FONTS, LANGUAGES } from '../data/mock.js';
import { pingBackend } from '../services/projectService.js';
import { api } from '../services/api.js';
import { isSupabaseConfigured, testSupabaseConnection } from '../services/supabaseClient.js';

const Section = ({ title, text, children }) => (
  <section className="card p-6"><h2 className="text-lg">{title}</h2>{text && <p className="mb-4 mt-1 text-sm text-muted">{text}</p>}<div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div></section>
);

export default function Settings() {
  const { settings, setSettings, projects, resetData, restoreSamples } = useApp();
  const [d, setD] = useState(settings);
  const [conn, setConn] = useState(null);
  const [sbConn, setSbConn] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const set = (k) => (v) => setD((p) => ({ ...p, [k]: v }));
  const test = async () => { setConn('checking'); try { await pingBackend(); setConn('ok'); } catch { setConn('fail'); } };
  const testSupabase = async () => { setSbConn('checking'); try { await testSupabaseConnection(); setSbConn('ok'); } catch { setSbConn('fail'); } };

  return (
    <>
      <PageHeader title="Settings" description="Preferences are stored in this browser."
        actions={<><button className="btn-ghost" onClick={() => { setD(defaultSettings); toast('Defaults restored. Save to apply.', { icon: '↺' }); }}>Restore defaults</button>
          <button className="btn-primary" onClick={() => { setSettings(d); toast.success('Settings saved'); }}>Save changes</button></>} />
      <div className="space-y-6">
        <Section title="Application preferences">
          <Field label="Your name"><input className="input" value={d.name} onChange={(e) => set('name')(e.target.value)} /></Field>
          <Select label="Default language" value={d.language} onChange={set('language')} options={LANGUAGES} />
          <Select label="Theme" value={d.theme} onChange={set('theme')} options={['Light']} />
          <div className="flex items-end pb-2"><Toggle checked={d.autosave} onChange={set('autosave')} label="Remember my last settings" /></div>
        </Section>
        <Section title="Default document formatting" text="Used when you open Word Studio.">
          <Select label="Page size" value={d.pageSize} onChange={set('pageSize')} options={PAGE_SIZES} />
          <Select label="Font" value={d.font} onChange={set('font')} options={FONTS} />
          <Field label={`Font size: ${d.fontSize} pt`}><input type="range" min="9" max="18" value={d.fontSize} onChange={(e) => set('fontSize')(+e.target.value)} className="w-full accent-primary" /></Field>
        </Section>
        <Section title="AI provider" text="Choose which hosted provider the backend should use. API keys belong in the backend .env file and are never entered or stored here.">
          <Select label="Provider" value={d.provider} onChange={set('provider')} options={['Gemini', 'OpenAI']} />
          <Field label="Model name"><input className="input" value={d.model} onChange={(e) => set('model')(e.target.value)} /></Field>
          <Field label="Backend URL"><input className="input bg-bg" readOnly value={api.defaults.baseURL} /></Field>
          <div className="flex items-end gap-3 pb-1"><button className="btn-ghost" onClick={test} disabled={conn === 'checking'}>{conn === 'checking' ? 'Checking…' : 'Test connection'}</button>
            {conn === 'ok' && <span className="flex items-center gap-1.5 text-sm text-success"><CheckCircle2 size={16} />Connected</span>}
            {conn === 'fail' && <span className="flex items-center gap-1.5 text-sm text-danger"><XCircle size={16} />Not reachable</span>}</div>
        </Section>
        <Section title="Supabase" text="Configured via frontend/.env (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).">
          <Field label="Supabase URL"><input className="input bg-bg" readOnly value={import.meta.env.VITE_SUPABASE_URL || 'Not configured'} /></Field>
          <div className="flex items-end gap-3 pb-1">
            <button className="btn-ghost" onClick={testSupabase} disabled={!isSupabaseConfigured || sbConn === 'checking'}>
              {sbConn === 'checking' ? 'Checking…' : 'Test Supabase'}
            </button>
            {sbConn === 'ok' && <span className="flex items-center gap-1.5 text-sm text-success"><CheckCircle2 size={16} />Connected</span>}
            {sbConn === 'fail' && <span className="flex items-center gap-1.5 text-sm text-danger"><XCircle size={16} />Not reachable</span>}
          </div>
        </Section>
        <Section title="Storage preferences" text={`${projects.length} projects are saved in this browser's localStorage.`}>
          <button className="btn-ghost" onClick={() => { restoreSamples(); toast.success('Sample projects restored'); }}>Restore sample projects</button>
          <button className="btn-ghost text-danger" onClick={() => setConfirm(true)}>Delete all local projects</button>
        </Section>
        <Section title="About"><div className="text-sm text-muted sm:col-span-2">Personal AI Studio 1.0.0. React + Vite frontend with a FastAPI backend planned. AI generation is mocked until the backend is connected, and exports download only when the backend returns a real file.</div></Section>
      </div>
      <Modal open={confirm} title="Delete all projects?" onClose={() => setConfirm(false)}
        footer={<><button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn-danger" onClick={() => { resetData(); setConfirm(false); toast.success('All projects deleted'); }}>Delete all</button></>}>
        <p className="text-sm text-muted">Every project in this browser will be removed. This cannot be undone.</p>
      </Modal>
    </>
  );
}
