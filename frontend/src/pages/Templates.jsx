import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LayoutTemplate, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { Tabs, Field, Select } from '../components/common/Fields.jsx';
import TemplateCard from '../components/documents/TemplateCard.jsx';
import PreviewPanel from '../components/documents/PreviewPanel.jsx';
import { SlideView } from '../components/presentations/SlideEditor.jsx';
import Modal from '../components/common/Modal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import { TYPE_META } from '../components/common/TypeIcon.jsx';
import { useApp } from '../context/AppContext.jsx';
import { fetchTemplates, createTemplate } from '../services/templateService.js';
import { errMsg } from '../services/api.js';
import { TEMPLATE_CATEGORIES } from '../data/mock.js';

const TABS = { All: null, 'Word templates': 'word', 'PDF templates': 'pdf', 'PowerPoint templates': 'ppt' };
const DB_TO_UI_TYPE = { docx: 'word', pdf: 'pdf', pptx: 'ppt' };
const UI_TO_DB_TYPE = { word: 'docx', pdf: 'pdf', ppt: 'pptx' };

const mapTemplate = (row) => {
  const cfg = row.configuration || {};
  const uiType = DB_TO_UI_TYPE[row.template_type] || 'word';
  const sections = Array.isArray(cfg.sections) ? cfg.sections : [];
  const defaultHtml = cfg.content || (sections.length
    ? `<h1>${row.name}</h1>` + sections.map((s) => `<h2>${s}</h2><p></p>`).join('')
    : `<h1>${row.name}</h1><p>${row.description || ''}</p>`);
  return {
    id: row.id,
    type: uiType,
    template_type: row.template_type,
    category: cfg.category || (row.is_default ? 'System' : 'Custom'),
    title: row.name,
    description: row.description || '',
    content: defaultHtml,
    slides: cfg.slides || (uiType === 'ppt' ? [{ id: 's1', title: row.name, bullets: [row.description || ''] }] : []),
    theme: cfg.theme || 'Slate Indigo',
    is_default: Boolean(row.is_default),
  };
};

export default function Templates() {
  const { addProject } = useApp();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('All');
  const [cat, setCat] = useState('All');
  const [preview, setPreview] = useState(null);

  const [creating, setCreating] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplType, setTplType] = useState('word');
  const [tplCat, setTplCat] = useState('Business');
  const [tplContent, setTplContent] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchTemplates();
      const mapped = (res.items || []).map(mapTemplate);
      setItems(mapped);
      const openId = sp.get('open');
      if (openId) {
        const found = mapped.find((x) => x.id === openId);
        if (found) setPreview(found);
      }
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const categories = ['All', ...new Set([...TEMPLATE_CATEGORIES, ...items.map((i) => i.category).filter(Boolean)])];
  const list = items.filter((t) => (!TABS[tab] || t.type === TABS[tab]) && (cat === 'All' || t.category === cat));

  const use = async (t) => {
    try {
      const p = await addProject({ type: t.type, title: t.title, content: t.content || '', slides: t.slides, theme: t.theme });
      toast.success(`Created from “${t.title}”`);
      nav(`${TYPE_META[t.type].route}?id=${p.id}`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const handleSaveTemplate = async () => {
    if (!tplName.trim()) return;
    setSaving(true);
    try {
      await createTemplate({
        name: tplName.trim(),
        description: tplDesc.trim() || null,
        template_type: UI_TO_DB_TYPE[tplType] || 'docx',
        configuration: { category: tplCat, content: tplContent || `<h1>${tplName.trim()}</h1><p></p>` },
      });
      setCreating(false);
      setTplName('');
      setTplDesc('');
      setTplContent('');
      toast.success('Template saved to Supabase');
      await load();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Templates"
        description="Start from a system or custom template stored in Supabase."
        actions={<button className="btn-primary" onClick={() => setCreating(true)}><Plus size={16} />New template</button>}
      />
      <div className="mb-5 space-y-3">
        <div className="overflow-x-auto"><Tabs tabs={Object.keys(TABS)} value={tab} onChange={setTab} /></div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition ${cat === c ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-white text-muted hover:text-heading'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="card"><LoadingState text="Loading templates…" /></div>
      ) : list.length === 0 ? (
        <EmptyState icon={LayoutTemplate} title="No templates match" text="Try another category or template type." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => <TemplateCard key={t.id} template={t} onUse={() => use(t)} onPreview={() => setPreview(t)} />)}
        </div>
      )}

      <Modal
        open={!!preview}
        title={preview?.title || ''}
        onClose={() => setPreview(null)}
        footer={<><button className="btn-ghost" onClick={() => setPreview(null)}>Close</button><button className="btn-primary" onClick={() => use(preview)}>Use template</button></>}
      >
        <div className="max-h-[50vh] overflow-auto">
          {preview?.type === 'ppt'
            ? <div className="space-y-2">{(preview.slides || []).slice(0, 3).map((s, i) => <SlideView key={s.id || i} slide={s} theme={preview.theme} small />)}</div>
            : <PreviewPanel html={preview?.content} size={10} />}
        </div>
      </Modal>

      <Modal
        open={creating}
        title="Save custom template"
        onClose={() => setCreating(false)}
        footer={<><button className="btn-ghost" onClick={() => setCreating(false)}>Cancel</button>
          <button className="btn-primary" disabled={!tplName.trim() || saving} onClick={handleSaveTemplate}>{saving ? 'Saving…' : 'Save template'}</button></>}
      >
        <div className="space-y-3">
          <Field label="Template name"><input className="input" autoFocus value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="e.g. Weekly Status Report" /></Field>
          <Field label="Description"><input className="input" value={tplDesc} onChange={(e) => setTplDesc(e.target.value)} placeholder="Short summary of when to use it" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" value={tplType} onChange={setTplType} options={['word', 'pdf', 'ppt']} />
            <Select label="Category" value={tplCat} onChange={setTplCat} options={TEMPLATE_CATEGORIES} />
          </div>
          <Field label="Initial HTML / structure"><textarea className="input min-h-[100px]" value={tplContent} onChange={(e) => setTplContent(e.target.value)} placeholder="<h1>Title</h1><h2>Section 1</h2><p>...</p>" /></Field>
        </div>
      </Modal>
    </>
  );
}
