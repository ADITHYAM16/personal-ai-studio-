import { useEffect, useState } from 'react';
import { Save, FileText, FileType, Sparkles, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { Select, Field, Tabs } from '../components/common/Fields.jsx';
import DocumentEditor from '../components/editor/DocumentEditor.jsx';
import PreviewPanel from '../components/documents/PreviewPanel.jsx';
import useSavedProject from '../hooks/useSavedProject.js';
import useExport from '../hooks/useExport.js';
import { useApp } from '../context/AppContext.jsx';
import { exportWord, exportPdf } from '../services/documentService.js';
import { generateContent } from '../services/aiService.js';
import { errMsg } from '../services/api.js';
import { PAGE_SIZES, FONTS, CONTENT_TYPES, TONES, LENGTHS, templates as fallbackTemplates } from '../data/mock.js';

const wordTemplates = ['Blank document', ...fallbackTemplates.filter((t) => t.type === 'word').map((t) => t.title)];

export default function WordStudio() {
  const { settings, refreshData } = useApp();
  const { id, existing, save } = useSavedProject('word');
  const [title, setTitle] = useState('Untitled document');
  const [instr, setInstr] = useState('');
  const [docType, setDocType] = useState(CONTENT_TYPES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [length, setLength] = useState(LENGTHS[1]);
  const [html, setHtml] = useState('');
  const [tpl, setTpl] = useState(wordTemplates[0]);
  const [page, setPage] = useState(settings.pageSize);
  const [font, setFont] = useState(settings.font);
  const [size, setSize] = useState(settings.fontSize);
  const [tab, setTab] = useState('Edit');
  const [busyGen, setBusyGen] = useState(false);
  const { busy, run } = useExport();

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setHtml(existing.content);
      if (existing.prompt) setInstr(existing.prompt);
    }
  }, [id]); // eslint-disable-line

  const applyTemplate = (name) => {
    setTpl(name);
    const t = fallbackTemplates.find((x) => x.title === name);
    if (t && (!html.trim() || confirm('Replace the current content with this template?'))) {
      setHtml(t.content);
      setTitle(t.title);
    }
  };

  const generate = async () => {
    if (!instr.trim()) return toast.error('Describe the document or topic first.');
    setBusyGen(true);
    try {
      const res = await generateContent({
        prompt: instr,
        project_id: id || undefined,
        generation_type: docType,
        tone,
        length,
        language: settings.language || 'English',
        output_format: 'document',
      });
      setHtml(res.html || '');
      if (res.title && title === 'Untitled document') setTitle(res.title);
      await refreshData();
      toast.success('AI draft generated');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyGen(false);
    }
  };

  const payload = {
    title,
    project_id: id || undefined,
    html,
    options: { pageSize: page, font, fontSize: size, template: tpl },
  };

  const handleExport = (label, fn) =>
    run(label, async () => {
      await fn();
      await refreshData();
    });

  return (
    <>
      <PageHeader
        title="Word Studio"
        description="Draft with Gemini, format, save to Supabase, and export Word or PDF documents."
        actions={<>
          <button className="btn-ghost" onClick={() => save({ title, content: html, prompt: instr, generated: Boolean(html) })}><Save size={16} />Save draft</button>
          <button className="btn-ghost" disabled={!!busy} onClick={() => handleExport('PDF', () => exportPdf(payload))}><FileType size={16} />Export PDF</button>
          <button className="btn-primary" disabled={!!busy} onClick={() => handleExport('DOCX', () => exportWord(payload))}><FileText size={16} />{busy === 'DOCX' ? 'Exporting…' : 'Export DOCX'}</button>
        </>}
      />
      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <div className="card h-fit space-y-4 p-5">
          <Field label="Document title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Topic or instructions"><textarea className="input min-h-[110px]" value={instr} onChange={(e) => setInstr(e.target.value)} placeholder="Describe the document you want Gemini to write…" /></Field>
          <Select label="Document type" value={docType} onChange={setDocType} options={CONTENT_TYPES} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Tone" value={tone} onChange={setTone} options={TONES} />
            <Select label="Length" value={length} onChange={setLength} options={LENGTHS} />
          </div>
          <button className="btn-primary w-full" onClick={generate} disabled={busyGen}>
            {html ? <RefreshCw size={16} /> : <Sparkles size={16} />}
            {busyGen ? 'Generating…' : html ? 'Regenerate with AI' : 'Generate with AI'}
          </button>
          <Select label="Template" value={tpl} onChange={applyTemplate} options={wordTemplates} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Page size" value={page} onChange={setPage} options={PAGE_SIZES} />
            <Select label="Font" value={font} onChange={setFont} options={FONTS} />
          </div>
          <Field label={`Font size: ${size} pt`}><input type="range" min="9" max="18" value={size} onChange={(e) => setSize(+e.target.value)} className="w-full accent-primary" /></Field>
        </div>
        <div className="min-w-0 space-y-3">
          <Tabs tabs={['Edit', 'Preview']} value={tab} onChange={setTab} />
          {tab === 'Edit' ? <DocumentEditor value={html} onChange={setHtml} font={font} size={size} />
            : <PreviewPanel html={html} font={font} size={size} pageSize={page} />}
        </div>
      </div>
    </>
  );
}
