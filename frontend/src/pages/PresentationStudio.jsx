import { useEffect, useState } from 'react';
import { Save, Presentation, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader.jsx';
import { Select, Field, Tabs } from '../components/common/Fields.jsx';
import SlideEditor, { SlideView } from '../components/presentations/SlideEditor.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import useSavedProject from '../hooks/useSavedProject.js';
import useExport from '../hooks/useExport.js';
import { exportPpt } from '../services/documentService.js';
import { generateContent } from '../services/aiService.js';
import { errMsg } from '../services/api.js';
import { THEMES, AUDIENCES, TONES } from '../data/mock.js';

export default function PresentationStudio() {
  const { id, existing, save } = useSavedProject('ppt');
  const [topic, setTopic] = useState('');
  const [instr, setInstr] = useState('');
  const [count, setCount] = useState(8);
  const [theme, setTheme] = useState(THEMES[0]);
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [slides, setSlides] = useState([]);
  const [tab, setTab] = useState('Outline');
  const [sel, setSel] = useState(0);
  const [loading, setLoading] = useState(false);
  const { busy, run } = useExport();

  useEffect(() => { if (existing) { setTopic(existing.title); setSlides(existing.slides || []); setTheme(existing.theme || THEMES[0]); setSel(0); } }, [id]); // eslint-disable-line

  const generate = async () => {
    if (!topic.trim()) return toast.error('Enter a topic first.');
    setLoading(true);
    try {
      const res = await generateContent({
        prompt: topic,
        existing_content: instr,
        slide_count: count,
        audience,
        tone,
        output_format: 'slides',
      });
      setSlides(res.slides || []);
      setSel(0);
      setTab('Outline');
      toast.success('Presentation outline generated');
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setLoading(false);
    }
  };
  const payload = { title: topic || 'Presentation', theme, instructions: instr, slides };

  return (
    <>
      <PageHeader title="Presentation Studio" description="Generate a slide outline, refine each slide, and export to PowerPoint."
        actions={<>
          <button className="btn-ghost" disabled={!slides.length} onClick={() => save({ title: topic || 'Untitled presentation', slides, theme, content: '' })}><Save size={16} />Save draft</button>
          <button className="btn-primary" disabled={!slides.length || !!busy} onClick={() => run('PPTX', () => exportPpt(payload))}><Presentation size={16} />{busy ? 'Exporting…' : 'Export PPTX'}</button>
        </>} />
      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <div className="card h-fit space-y-4 p-5">
          <Field label="Topic"><input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Launching our mobile app" /></Field>
          <Field label="Detailed instructions"><textarea className="input min-h-[100px]" value={instr} onChange={(e) => setInstr(e.target.value)} placeholder="Key points, data to include, things to avoid…" /></Field>
          <Field label={`Number of slides: ${count}`}><input type="range" min="3" max="15" value={count} onChange={(e) => setCount(+e.target.value)} className="w-full accent-primary" /></Field>
          <Select label="Theme" value={theme} onChange={setTheme} options={THEMES} />
          <div className="grid grid-cols-2 gap-3"><Select label="Audience" value={audience} onChange={setAudience} options={AUDIENCES} /><Select label="Tone" value={tone} onChange={setTone} options={TONES} /></div>
          <button className="btn-primary w-full" onClick={generate} disabled={loading}><Sparkles size={16} />{loading ? 'Generating…' : 'Generate outline'}</button>
        </div>
        <div className="min-w-0 space-y-4">
          {loading ? <div className="card"><LoadingState text="Building slide outline…" /></div>
            : !slides.length ? <EmptyState icon={Presentation} title="No slides yet" text="Enter a topic and generate an outline. Output is mock content until the backend is connected." />
            : (<>
              <Tabs tabs={['Outline', 'Editor', 'Preview']} value={tab} onChange={setTab} />
              {tab === 'Outline' && <ol className="card divide-y divide-line">{slides.map((s, i) => (
                <li key={s.id}><button className="flex w-full gap-4 p-4 text-left hover:bg-bg" onClick={() => { setSel(i); setTab('Editor'); }}>
                  <span className="w-6 text-sm text-muted">{i + 1}</span><span><span className="font-medium">{s.title}</span><span className="mt-0.5 block text-sm text-muted">{s.bullets.filter(Boolean).join(' · ')}</span></span></button></li>))}</ol>}
              {tab === 'Editor' && <SlideEditor slides={slides} onChange={setSlides} theme={theme} selected={sel} onSelect={setSel} />}
              {tab === 'Preview' && <div className="grid gap-4 sm:grid-cols-2">{slides.map((s) => <SlideView key={s.id} slide={s} theme={theme} />)}</div>}
            </>)}
        </div>
      </div>
    </>
  );
}
