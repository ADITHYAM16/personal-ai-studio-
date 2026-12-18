import { useEffect, useState } from 'react';
import { Save, FileType, FileText, Sparkles, MessageSquare, FilePlus2 } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { Select, Field, Toggle } from '../components/common/Fields.jsx';
import FileUpload from '../components/common/FileUpload.jsx';
import PreviewPanel from '../components/documents/PreviewPanel.jsx';
import useSavedProject from '../hooks/useSavedProject.js';
import useExport from '../hooks/useExport.js';
import { useApp } from '../context/AppContext.jsx';
import { exportPdf, exportWord } from '../services/documentService.js';
import { uploadFiles } from '../services/uploadService.js';
import { summarizeContent, analyzeContent } from '../services/aiService.js';
import { errMsg } from '../services/api.js';
import { PAGE_SIZES } from '../data/mock.js';
import { textToHtml } from '../utils/helpers.js';

export default function PDFStudio() {
  const { refreshData } = useApp();
  const { id, existing, save } = useSavedProject('pdf');
  const [title, setTitle] = useState('Untitled PDF');
  const [text, setText] = useState('');
  const [uploadId, setUploadId] = useState(null);
  const [summary, setSummary] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [busyAi, setBusyAi] = useState('');
  const [size, setSize] = useState('A4');
  const [orientation, setOrientation] = useState('Portrait');
  const [margin, setMargin] = useState('Normal');
  const [header, setHeader] = useState('');
  const [footer, setFooter] = useState('');
  const [pageNumbers, setPageNumbers] = useState(true);
  const { busy, run } = useExport();
  const html = text.includes('<h') ? text : textToHtml(text);

  useEffect(() => {
    if (!existing) return;
    const s = existing.settings || {};
    setTitle(existing.title);
    setText(existing.content);
    setSize(s.size || 'A4');
    setOrientation(s.orientation || 'Portrait');
    setMargin(s.margin || 'Normal');
    setHeader(s.header || '');
    setFooter(s.footer || '');
    setPageNumbers(s.pageNumbers ?? true);
  }, [id]); // eslint-disable-line

  const onFiles = async (files) => {
    if (!files?.length) return;
    setBusyAi('upload');
    try {
      const res = await uploadFiles(files, id || undefined);
      const uploaded = res.items?.[0];
      if (uploaded) {
        setUploadId(uploaded.id);
        setText(uploaded.extracted_text || '');
        setTitle((uploaded.original_filename || 'Untitled PDF').replace(/\.[^.]+$/, ''));
        setSummary('');
        setAnswer('');
        toast.success(`Extracted text from ${uploaded.original_filename}`);
      }
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyAi('');
    }
  };

  const handleSummarize = async () => {
    if (!text.trim() && !uploadId) return toast.error('Upload a PDF or enter text first.');
    setBusyAi('summarize');
    try {
      const res = await summarizeContent({ upload_id: uploadId || undefined, text: text || undefined, project_id: id || undefined });
      const pts = (res.key_points || []).map((p) => `• ${p}`).join('\n');
      setSummary(`${res.summary || ''}${pts ? `\n\n${pts}` : ''}`);
      await refreshData();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyAi('');
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    if (!text.trim() && !uploadId) return toast.error('Upload a PDF or enter text first.');
    setBusyAi('ask');
    try {
      const res = await analyzeContent({ upload_id: uploadId || undefined, text: text || undefined, question, project_id: id || undefined, action: 'qa' });
      setAnswer(res.answer || '');
      await refreshData();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusyAi('');
    }
  };

  const handleGenerateReport = async () => {
    if (!text.trim() && !uploadId) return toast.error('Upload a PDF or enter text first.');
    setBusyAi('report');
    try {
      const res = await analyzeContent({
        upload_id: uploadId || undefined,
        text: text || undefined,
        question: 'Create a structured executive report summarizing the key findings, insights, and recommendations from this document.',
        project_id: id || undefined,
        action: 'report',
      });
      const evidence = (res.evidence || []).map((item) => `<li>${item}</li>`).join('');
      const reportHtml = `<h1>${title} — Report</h1><p>${res.answer || ''}</p>${evidence ? `<h2>Key Evidence</h2><ul>${evidence}</ul>` : ''}`;
      setText(reportHtml);
      await refreshData();
      toast.success('Report generated into editor');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusyAi('');
    }
  };

  const cfg = { size, orientation, margin, header, footer, pageNumbers };
  const handleExport = (label, fn) =>
    run(label, async () => {
      await fn();
      await refreshData();
    });

  return (
    <>
      <PageHeader
        title="PDF Studio"
        description="Upload PDFs, extract text, analyze with Gemini, and export formatted PDF or Word reports."
        actions={<>
          <button className="btn-ghost" onClick={() => save({ title, content: html, settings: cfg, generated: Boolean(text.trim()) })}><Save size={16} />Save draft</button>
          <button className="btn-ghost" disabled={!!busy || !text.trim()} onClick={() => handleExport('DOCX', () => exportWord({ title, project_id: id || undefined, html }))}><FileText size={16} />Export DOCX</button>
          <button className="btn-primary" disabled={!!busy || !text.trim()} onClick={() => handleExport('PDF', () => exportPdf({ title, project_id: id || undefined, html, options: cfg }))}><FileType size={16} />{busy === 'PDF' ? 'Exporting…' : 'Export PDF'}</button>
        </>}
      />
      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <div className="card h-fit space-y-4 p-5">
          <FileUpload accept={['txt', 'pdf', 'docx']} multiple={false} label={busyAi === 'upload' ? 'Extracting text…' : 'Upload PDF, DOCX, or TXT'} onFiles={onFiles} />
          <Field label="Title"><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
          <Field label="Extracted / report content"><textarea className="input min-h-[160px]" value={text} onChange={(e) => setText(e.target.value)} placeholder="Upload a PDF or paste content here." /></Field>
          <div className="flex flex-wrap gap-2">
            <button className="btn-ghost flex-1" disabled={!!busyAi || (!text.trim() && !uploadId)} onClick={handleSummarize}>
              <Sparkles size={15} />{busyAi === 'summarize' ? 'Summarizing…' : 'Summarize'}
            </button>
            <button className="btn-ghost flex-1" disabled={!!busyAi || (!text.trim() && !uploadId)} onClick={handleGenerateReport}>
              <FilePlus2 size={15} />{busyAi === 'report' ? 'Building…' : 'Build report'}
            </button>
          </div>
          {summary && <div className="rounded-xl bg-bg p-3 text-xs whitespace-pre-line">{summary}</div>}
          <form className="flex gap-2" onSubmit={handleAsk}>
            <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask a question about this PDF…" />
            <button className="btn-primary" disabled={!!busyAi || !question.trim()}><MessageSquare size={15} /></button>
          </form>
          {answer && <div className="rounded-xl bg-bg p-3 text-xs">{answer}</div>}
          <div className="grid grid-cols-2 gap-3">
            <Select label="Page size" value={size} onChange={setSize} options={PAGE_SIZES} />
            <Select label="Orientation" value={orientation} onChange={setOrientation} options={['Portrait', 'Landscape']} />
          </div>
          <Select label="Margins" value={margin} onChange={setMargin} options={['Narrow', 'Normal', 'Wide']} />
          <Field label="Header text"><input className="input" value={header} onChange={(e) => setHeader(e.target.value)} /></Field>
          <Field label="Footer text"><input className="input" value={footer} onChange={(e) => setFooter(e.target.value)} /></Field>
          <Toggle checked={pageNumbers} onChange={setPageNumbers} label="Show page numbers" />
        </div>
        <div className="min-w-0">
          <h2 className="mb-3 text-lg">Preview</h2>
          <PreviewPanel html={html} font="Georgia" size={11} pageSize={size} orientation={orientation} margin={margin} header={header} footer={footer} pageNumbers={pageNumbers} />
        </div>
      </div>
    </>
  );
}
