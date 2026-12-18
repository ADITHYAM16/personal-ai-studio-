import { Plus, Trash2 } from 'lucide-react';
import { SLIDE_THEMES } from '../../data/mock.js';
import { uid } from '../../utils/helpers.js';

export const SlideView = ({ slide, theme, small }) => (
  <div className={`aspect-video w-full overflow-hidden rounded-xl p-[6%] ${SLIDE_THEMES[theme]}`}>
    <div className={`font-semibold ${small ? 'text-sm' : 'text-2xl sm:text-3xl'}`}>{slide?.title || 'Untitled slide'}</div>
    <ul className={`mt-[4%] space-y-1 ${small ? 'text-[9px]' : 'text-sm sm:text-lg'}`}>
      {(slide?.bullets || []).filter(Boolean).map((b, i) => <li key={i} className="flex gap-2"><span>•</span><span>{b}</span></li>)}
    </ul>
  </div>
);

export default function SlideEditor({ slides, onChange, theme, selected, onSelect }) {
  const cur = slides[selected] || slides[0];
  const patch = (data) => onChange(slides.map((s) => (s.id === cur.id ? { ...s, ...data } : s)));
  const add = () => { const s = { id: uid(), title: 'New slide', bullets: ['Add your point'] }; onChange([...slides, s]); onSelect(slides.length); };
  const del = () => { if (slides.length < 2) return; onChange(slides.filter((s) => s.id !== cur.id)); onSelect(Math.max(0, selected - 1)); };
  if (!cur) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-[200px_1fr]">
      <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-y-auto lg:overflow-x-visible lg:max-h-[560px]">
        {slides.map((s, i) => (
          <button key={s.id} onClick={() => onSelect(i)} className={`w-40 shrink-0 rounded-xl border-2 p-1 text-left lg:w-full ${i === selected ? 'border-primary' : 'border-transparent'}`} aria-label={`Slide ${i + 1}`}>
            <SlideView slide={s} theme={theme} small /><div className="mt-1 px-1 text-xs text-muted">{i + 1}</div>
          </button>))}
        <button onClick={add} className="btn-ghost w-40 shrink-0 lg:w-full"><Plus size={16} />Add slide</button>
      </div>
      <div className="card space-y-4 p-5">
        <div><span className="label">Slide title</span><input className="input" value={cur.title} onChange={(e) => patch({ title: e.target.value })} /></div>
        <div><span className="label">Bullet points (one per line)</span>
          <textarea className="input min-h-[140px]" value={cur.bullets.join('\n')} onChange={(e) => patch({ bullets: e.target.value.split('\n') })} /></div>
        <button onClick={del} disabled={slides.length < 2} className="btn-ghost text-danger"><Trash2 size={16} />Delete slide</button>
      </div>
    </div>
  );
}
