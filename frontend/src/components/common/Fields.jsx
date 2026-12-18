import { ChevronDown } from 'lucide-react';

export const Field = ({ label, children, className = '' }) => (
  <label className={`block ${className}`}>{label && <span className="label">{label}</span>}{children}</label>
);
export const Select = ({ label, value, onChange, options, className }) => (
  <Field label={label} className={className}>
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input appearance-none pr-9">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
    </div>
  </Field>
);
export const Toggle = ({ checked, onChange, label }) => (
  <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm">
    <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-primary' : 'bg-line'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </span>{label}
  </button>
);
export const Tabs = ({ tabs, value, onChange }) => (
  <div className="inline-flex rounded-xl border border-line bg-white p-1" role="tablist">
    {tabs.map((t) => (
      <button key={t} role="tab" aria-selected={value === t} onClick={() => onChange(t)}
        className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${value === t ? 'bg-primary text-white' : 'text-muted hover:text-heading'}`}>{t}</button>
    ))}
  </div>
);
