import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Copy, RefreshCw, Pencil, Eye, Save, Download, FileText, FileType, Presentation } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { Select, Field } from '../components/common/Fields.jsx';
import Dropdown, { DropdownItem } from '../components/common/Dropdown.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import DocumentEditor from '../components/editor/DocumentEditor.jsx';
import useSavedProject from '../hooks/useSavedProject.js';
import useExport from '../hooks/useExport.js';
import { exportWord, exportPdf, exportPpt } from '../services/documentService.js';
import { generateContent } from '../services/aiService.js';
import { errMsg } from '../services/api.js';
import { CONTENT_TYPES, TONES, LENGTHS, LANGUAGES } from '../data/mock.js';
import { stripHtml } from '../utils/helpers.js';

export default function AIWriter() {
  const { state } = useLocation();
  const nav = useNavigate();
  const { id, existing, save } = useSavedProject('writer');
  const [prompt, setPrompt] = useState(state?.prompt || '');
  const [type, setType] = useState(CONTENT_TYPES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [length, setLength] = useState(LENGTHS[1]);
  const [language, setLanguage] = useState('English');
  const [html, setHtml] = useState('');
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const { busy, run } = useExport();

  useEffect(() => { if (existing) { setHtml(existing.content); setPrompt(existing.prompt || ''); } }, [id]); // eslint-disable-line

  const generate = async () => {
    if (!prompt.trim()) return toast.error('Add instructions first, for example the topic and audience.');
    setLoading(true); setEditing(false);
    try {
      const res = await generateContent({
        prompt,
        generation_type: type,
        tone,
        length,
        language,
        output_format: 'document',
      });
      setHtml(res.html || '');
      toast.success('Content generated');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };
  const title = (stripHtml(html.match(/<h1>(.*?)<\/h1>/)?.[1] || '') || prompt.slice(0, 50) || 'Untitled').trim();
  const copy = async () => { try { await navigator.clipboard.writeText(stripHtml(html)); toast.success('Copied to clipboard'); } catch { toast.error('Clipboard is blocked by the browser.'); } };

  return (
    <>
      <PageHeader title="AI Writer" description="Describe what you need and shape the result. Output is mock content until the backend is connected." />
      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <div className="card h-fit space-y-4 p-5">
          <Field label="Instructions"><textarea className="input min-h-[150px]" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Example: Summarize the benefits of remote work for a small design agency, with two recommendations." /></Field>
          <Select label="Content type" value={type} onChange={setType} options={CONTENT_TYPES} />
          <div className="grid grid-cols-2 gap-3"><Select label="Tone" value={tone} onChange={setTone} options={TONES} /><Select label="Language" value={language} onChange={setLanguage} options={LANGUAGES} /></div>
          <Select label="Length" value={length} onChange={setLength} options={LENGTHS} />
          <button className="btn-primary w-full" onClick={generate} disabled={loading}><Sparkles size={16} />{loading ? 'Generating…' : 'Generate content'}</button>
        </div>

        <div className="min-w-0">
          {loading ? <div className="card"><LoadingState text="Generating mock content…" /></div>
            : !html ? <EmptyState icon={Sparkles} title="Nothing generated yet" text="Write instructions on the left and choose Generate content to see a preview here." />
            : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <button className="btn-ghost" onClick={() => setEditing((e) => !e)}>{editing ? <><Eye size={16} />Preview</> : <><Pencil size={16} />Edit</>}</button>
                  <button className="btn-ghost" onClick={generate}><RefreshCw size={16} />Regenerate</button>
                  <button className="btn-ghost" onClick={copy}><Copy size={16} />Copy</button>
                  <button className="btn-ghost" onClick={() => save({ title, content: html, prompt, generated: true })}><Save size={16} />Save</button>
                  <Dropdown trigger={() => <button className="btn-primary" disabled={!!busy}><Download size={16} />{busy ? `Exporting ${busy}…` : 'Export'}</button>}>
                    <DropdownItem icon={FileText} onClick={() => run('DOCX', () => exportWord({ title, html }))}>Word (.docx)</DropdownItem>
                    <DropdownItem icon={FileType} onClick={() => run('PDF', () => exportPdf({ title, html }))}>PDF</DropdownItem>
                    <DropdownItem icon={Presentation} onClick={() => run('PPTX', () => exportPpt({ title, html }))}>PowerPoint (.pptx)</DropdownItem>
                    <DropdownItem icon={FileText} onClick={async () => { const p = await save({ title, content: html }); if (p) nav('/word-studio?id=' + p.id); }}>Continue in Word Studio</DropdownItem>
                  </Dropdown>
                </div>
                {editing ? <DocumentEditor value={html} onChange={setHtml} font="Inter" size={11} />
                  : <div className="card doc-body p-6 sm:p-8" dangerouslySetInnerHTML={{ __html: html }} />}
              </div>)}
        </div>
      </div>
    </>
  );
}
