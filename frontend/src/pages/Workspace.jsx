import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, FolderOpen, Plus, Download, Trash2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import SearchBar from '../components/common/SearchBar.jsx';
import { Select, Field, Tabs } from '../components/common/Fields.jsx';
import DocumentCard from '../components/documents/DocumentCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import Modal from '../components/common/Modal.jsx';
import TypeIcon, { TYPE_META } from '../components/common/TypeIcon.jsx';
import { useApp } from '../context/AppContext.jsx';
import { deleteDocument, downloadById } from '../services/documentService.js';
import { errMsg } from '../services/api.js';
import { downloadText, formatBytes, formatDate, stripHtml } from '../utils/helpers.js';

const FILTERS = { 'All types': null, Word: 'word', PDF: 'pdf', PowerPoint: 'ppt', 'AI Writer': 'writer' };
const DOC_FILTERS = { 'All files': null, 'Word (.docx)': 'docx', 'PDF (.pdf)': 'pdf', 'PowerPoint (.pptx)': 'pptx' };
const DOC_TYPE_MAP = { docx: 'word', pdf: 'pdf', pptx: 'ppt' };

export default function Workspace() {
  const { projects, documents, generations, dataLoading, addProject, updateProject, deleteProject, refreshData } = useApp();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const [tab, setTab] = useState('Projects');
  const [filter, setFilter] = useState('All types');
  const [docFilter, setDocFilter] = useState('All files');
  const [sort, setSort] = useState('Newest first');
  const [view, setView] = useState('grid');

  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('word');
  const [renaming, setRenaming] = useState(null);
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deletingDoc, setDeletingDoc] = useState(null);
  const [busy, setBusy] = useState(false);

  const list = useMemo(() => {
    let r = projects.filter((p) => (!FILTERS[filter] || p.type === FILTERS[filter]) && (p.title + stripHtml(p.content)).toLowerCase().includes(q.toLowerCase()));
    r = [...r].sort((a, b) => sort === 'Name (A–Z)' ? a.title.localeCompare(b.title) : sort === 'Oldest first' ? new Date(a.updatedAt) - new Date(b.updatedAt) : new Date(b.updatedAt) - new Date(a.updatedAt));
    return r;
  }, [projects, q, filter, sort]);

  const docList = useMemo(() => {
    return documents.filter((d) => (!DOC_FILTERS[docFilter] || d.document_type === DOC_FILTERS[docFilter]) && (d.title || '').toLowerCase().includes(q.toLowerCase()));
  }, [documents, docFilter, q]);

  const downloadProject = (p) => {
    const safe = p.title.replace(/[^\w\- ]+/g, '').trim() || 'project';
    if (p.type === 'ppt') downloadText(`${safe}.json`, JSON.stringify({ title: p.title, theme: p.theme, slides: p.slides }, null, 2), 'application/json');
    else downloadText(`${safe}.html`, `<!doctype html><meta charset="utf-8"><title>${p.title}</title><body>${p.content}</body>`, 'text/html');
    toast.success('Project draft downloaded');
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setBusy(true);
    try {
      const created = await addProject({ title: newName.trim(), type: newType, content: '' });
      setCreating(false);
      setNewName('');
      toast.success('Project created');
      nav(`${TYPE_META[created.type].route}?id=${created.id}`);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const handleRename = async () => {
    if (!name.trim() || !renaming) return;
    setBusy(true);
    try {
      await updateProject(renaming.id, { title: name.trim() });
      setRenaming(null);
      toast.success('Project renamed');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteProject(deleting.id);
      setDeleting(null);
      toast.success('Project deleted');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadDoc = async (doc) => {
    try {
      await downloadById(doc.id, `${doc.title || 'document'}.${doc.document_type || 'bin'}`);
      toast.success('Document downloaded');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const handleDeleteDoc = async () => {
    if (!deletingDoc) return;
    setBusy(true);
    try {
      await deleteDocument(deletingDoc.id);
      await refreshData();
      setDeletingDoc(null);
      toast.success('Document deleted');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader
        title="My Workspace"
        description="Your projects, exported documents, and AI history stored in Supabase."
        actions={<button className="btn-primary" onClick={() => setCreating(true)}><Plus size={16} />New project</button>}
      />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={['Projects', 'Exported Documents', 'AI History']} value={tab} onChange={setTab} />
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-end">
        <SearchBar className="flex-1" value={q} onChange={(v) => setSp(v ? { q: v } : {}, { replace: true })} placeholder={tab === 'Projects' ? 'Search projects' : 'Search documents'} />
        {tab === 'Projects' && (
          <>
            <Select className="md:w-44" value={filter} onChange={setFilter} options={Object.keys(FILTERS)} />
            <Select className="md:w-44" value={sort} onChange={setSort} options={['Newest first', 'Oldest first', 'Name (A–Z)']} />
            <div className="flex rounded-xl border border-line bg-white p-1">
              {[['grid', LayoutGrid], ['list', List]].map(([v, I]) => (
                <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} className={`rounded-lg p-2 ${view === v ? 'bg-primary text-white' : 'text-muted'}`}><I size={16} /></button>
              ))}
            </div>
          </>
        )}
        {tab === 'Exported Documents' && (
          <Select className="md:w-48" value={docFilter} onChange={setDocFilter} options={Object.keys(DOC_FILTERS)} />
        )}
      </div>

      {dataLoading && projects.length === 0 && documents.length === 0 ? (
        <div className="card"><LoadingState text="Loading workspace…" /></div>
      ) : tab === 'Projects' ? (
        list.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No projects found" text={q || filter !== 'All types' ? 'Try a different search or filter.' : 'Create a project or save a draft from any studio.'} />
        ) : (
          <div className={view === 'grid' ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-3'}>
            {list.map((p) => (
              <DocumentCard
                key={p.id}
                project={p}
                view={view}
                onOpen={() => nav(`${TYPE_META[p.type].route}?id=${p.id}`)}
                onRename={() => { setRenaming(p); setName(p.title); }}
                onDelete={() => setDeleting(p)}
                onDownload={() => downloadProject(p)}
              />
            ))}
          </div>
        )
      ) : tab === 'Exported Documents' ? (
        docList.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No exported documents yet" text="Export a Word, PDF, or PowerPoint file from any studio to store it privately in Supabase." />
        ) : (
          <div className="card divide-y divide-line">
            {docList.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-4 p-4">
                <TypeIcon type={DOC_TYPE_MAP[d.document_type] || 'word'} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{d.title}</div>
                  <div className="text-xs text-muted">
                    {(d.document_type || '').toUpperCase()} · {d.file_size ? formatBytes(d.file_size) : '—'} · {formatDate(d.created_at)}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost !px-3 !py-1.5 text-sm" onClick={() => handleDownloadDoc(d)}><Download size={15} />Download</button>
                  <button className="btn-ghost !px-3 !py-1.5 text-sm text-danger" onClick={() => setDeletingDoc(d)}><Trash2 size={15} />Delete</button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : generations.length === 0 ? (
        <EmptyState icon={Sparkles} title="No AI generations yet" text="Generated content from AI Writer, Word Studio, and Presentation Studio will appear here." />
      ) : (
        <div className="card divide-y divide-line">
          {generations.map((g) => (
            <div key={g.id} className="flex items-start gap-3 p-4">
              <div className="rounded-xl bg-primary-soft p-2.5 text-primary"><Sparkles size={16} /></div>
              <div className="min-w-0 flex-1">
                <div className="font-medium">{g.prompt}</div>
                <div className="mt-0.5 text-xs text-muted">
                  {g.generation_type || 'general'} · {g.ai_provider || 'gemini'} ({g.model_name || 'default'}) · {g.status} · {formatDate(g.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={creating}
        title="New project"
        onClose={() => setCreating(false)}
        footer={<><button className="btn-ghost" onClick={() => setCreating(false)}>Cancel</button>
          <button className="btn-primary" disabled={!newName.trim() || busy} onClick={handleCreate}>{busy ? 'Creating…' : 'Create project'}</button></>}
      >
        <div className="space-y-4">
          <Field label="Project name"><input className="input" autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Q4 Product Strategy" /></Field>
          <Select label="Studio type" value={newType} onChange={setNewType} options={[
            { value: 'word', label: 'Word Studio' },
            { value: 'pdf', label: 'PDF Studio' },
            { value: 'ppt', label: 'Presentation Studio' },
            { value: 'writer', label: 'AI Writer' },
          ].map((o) => o.value)} />
        </div>
      </Modal>

      <Modal
        open={!!renaming}
        title="Rename project"
        onClose={() => setRenaming(null)}
        footer={<><button className="btn-ghost" onClick={() => setRenaming(null)}>Cancel</button>
          <button className="btn-primary" disabled={!name.trim() || busy} onClick={handleRename}>{busy ? 'Saving…' : 'Save name'}</button></>}
      >
        <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} aria-label="Project name" />
      </Modal>

      <Modal
        open={!!deleting}
        title="Delete project?"
        onClose={() => setDeleting(null)}
        footer={<><button className="btn-ghost" onClick={() => setDeleting(null)}>Cancel</button>
          <button className="btn-danger" disabled={busy} onClick={handleDelete}>{busy ? 'Deleting…' : 'Delete'}</button></>}
      >
        <p className="text-sm text-muted">“{deleting?.title}” will be removed from Supabase. This cannot be undone.</p>
      </Modal>

      <Modal
        open={!!deletingDoc}
        title="Delete exported document?"
        onClose={() => setDeletingDoc(null)}
        footer={<><button className="btn-ghost" onClick={() => setDeletingDoc(null)}>Cancel</button>
          <button className="btn-danger" disabled={busy} onClick={handleDeleteDoc}>{busy ? 'Deleting…' : 'Delete'}</button></>}
      >
        <p className="text-sm text-muted">“{deletingDoc?.title}” will be permanently deleted from Supabase Storage and your history.</p>
      </Modal>
    </>
  );
}
