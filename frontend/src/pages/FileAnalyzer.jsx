import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Trash2, Sparkles, MessageSquare, FilePlus2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import FileUpload from '../components/common/FileUpload.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useApp } from '../context/AppContext.jsx';
import { uploadFiles } from '../services/uploadService.js';
import { summarizeContent, analyzeContent } from '../services/aiService.js';
import { errMsg } from '../services/api.js';
import { formatBytes, formatDate, uid, textToHtml } from '../utils/helpers.js';

const NEEDS_BACKEND = 'Text extraction for PDF and DOCX files runs on the backend (POST /api/uploads). Upload a .txt file to try the full flow now.';

export default function FileAnalyzer() {
  const nav = useNavigate();
  const { addProject } = useApp();
  const [files, setFiles] = useState([]);
  const [selId, setSelId] = useState(null);
  const [summary, setSummary] = useState('');
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState('');
  const sel = files.find((f) => f.id === selId);

  const onFiles = async (list) => {
    try {
      const res = await uploadFiles(list);
      const uploaded = (res.items || []).map((u) => ({
        id: u.id,
        name: u.original_filename,
        ext: u.file_type || 'txt',
        size: u.file_size || 0,
        date: u.created_at || new Date().toISOString(),
        text: u.extracted_text || '',
      }));
      if (uploaded.length) {
        setFiles((p) => [...p, ...uploaded]);
        setSelId(uploaded[0].id);
        setSummary('');
        setAnswer('');
        toast.success(`Uploaded ${uploaded.length} file(s)`);
      }
    } catch (e) {
      toast.error(errMsg(e));
    }
  };
  const remove = (id) => { setFiles((p) => p.filter((f) => f.id !== id)); if (selId === id) { setSelId(null); setSummary(''); setAnswer(''); } };
  const guard = () => { if (!sel?.text) { toast(NEEDS_BACKEND, { icon: 'ℹ️', duration: 5000 }); return false; } return true; };

  const handleSummarize = async () => {
    if (!guard()) return;
    try {
      const res = await summarizeContent({ upload_id: sel.id, text: sel.text });
      const pts = (res.key_points || []).map((p) => `• ${p}`).join('\n');
      setSummary(`${res.summary || ''}${pts ? `\n\n${pts}` : ''}`);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!q.trim() || !guard()) return;
    try {
      const res = await analyzeContent({ upload_id: sel.id, text: sel.text, question: q });
      setAnswer(res.answer || '');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <>
      <PageHeader title="File Analyzer" description="Upload files to preview their text, summarize them, ask questions, or start a new document from them." />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          <FileUpload onFiles={onFiles} />
          <div className="card divide-y divide-line">
            {files.length === 0 && <p className="p-4 text-sm text-muted">No files uploaded yet.</p>}
            {files.map((f) => (
              <div key={f.id} className={`flex items-center gap-3 p-3 ${f.id === selId ? 'bg-primary-soft/60' : ''}`}>
                <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => { setSelId(f.id); setSummary(''); setAnswer(''); }}>
                  <FileText size={18} className="shrink-0 text-primary" /><span className="min-w-0"><span className="block truncate text-sm font-medium">{f.name}</span><span className="text-xs text-muted">{formatBytes(f.size)}</span></span></button>
                <button onClick={() => remove(f.id)} className="rounded-lg p-1.5 text-muted hover:bg-bg hover:text-danger" aria-label={`Remove ${f.name}`}><Trash2 size={16} /></button>
              </div>))}
          </div>
        </div>
        <div className="min-w-0">
          {!sel ? <EmptyState icon={FileText} title="Select a file" text="Upload a PDF, DOCX, or TXT file to see its details and extracted text." /> : (
            <div className="space-y-4">
              <div className="card grid gap-3 p-5 text-sm sm:grid-cols-4">
                {[['Name', sel.name], ['Type', sel.ext.toUpperCase()], ['Size', formatBytes(sel.size)], ['Uploaded', formatDate(sel.date)]].map(([k, v]) => <div key={k} className="min-w-0"><div className="text-xs text-muted">{k}</div><div className="truncate font-medium">{v}</div></div>)}
              </div>
              <section className="card p-5"><h2 className="mb-2 text-base">Extracted text</h2>
                <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-bg p-4 font-sans text-sm">{sel.text || NEEDS_BACKEND}</pre></section>
              <section className="card space-y-3 p-5"><div className="flex items-center justify-between"><h2 className="text-base">Summary</h2>
                <button className="btn-ghost" onClick={handleSummarize}><Sparkles size={16} />Summarize</button></div>
                {summary && <p className="whitespace-pre-line rounded-xl bg-bg p-4 text-sm">{summary}</p>}</section>
              <section className="card space-y-3 p-5"><h2 className="text-base">Ask about this file</h2>
                <form className="flex gap-2" onSubmit={handleAsk}>
                  <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="What is the deadline?" /><button className="btn-primary" disabled={!q.trim()}><MessageSquare size={16} />Ask</button></form>
                {answer && <p className="rounded-xl bg-bg p-4 text-sm">{answer}</p>}</section>
              <button className="btn-primary" onClick={async () => {
                if (!guard()) return;
                try {
                  const p = await addProject({ type: 'word', title: sel.name.replace(/\.[^.]+$/, ''), content: textToHtml(sel.text), generated: true });
                  toast.success('Document created'); nav(`/word-studio?id=${p.id}`);
                } catch (e) { toast.error(errMsg(e)); }
              }}><FilePlus2 size={16} />Generate document from this file</button>
            </div>)}
        </div>
      </div>
    </>
  );
}
