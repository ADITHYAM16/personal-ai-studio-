import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import PageHeader from '../components/common/PageHeader.jsx';

const FAQ = [
  ['Why does generated content look generic?', 'AI generation is mocked in this version so you can test the whole interface. Once the FastAPI backend is connected to Gemini or OpenAI, the same buttons will call it.'],
  ['Why do exports show an error?', 'DOCX, PDF, and PPTX files are produced by the backend (python-docx, ReportLab, python-pptx). The app never fakes an export, so downloads work only when the server returns a real file.'],
  ['Where is my work saved?', 'Drafts are stored in your browser’s localStorage. Clearing browser data removes them. Use Download in My Workspace to keep a copy.'],
  ['Which files can I upload?', 'PDF, DOCX, and TXT up to 10 MB. TXT text is read in the browser; PDF and DOCX extraction needs the backend.'],
  ['How do I start the backend?', 'See the README. It describes the planned FastAPI endpoints and the folder layout under backend/.']
];
export default function Help() {
  const [open, setOpen] = useState(0);
  return (
    <>
      <PageHeader title="Help" description="Answers to common questions." />
      <div className="card max-w-3xl divide-y divide-line">
        {FAQ.map(([q, a], i) => (
          <div key={q}>
            <button className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              {q}<ChevronDown size={18} className={`shrink-0 text-muted transition ${open === i ? 'rotate-180' : ''}`} /></button>
            {open === i && <p className="px-5 pb-5 text-sm text-muted">{a}</p>}
          </div>))}
      </div>
    </>
  );
}
