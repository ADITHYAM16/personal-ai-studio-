import TypeIcon, { TYPE_META } from '../common/TypeIcon.jsx';

export default function TemplateCard({ template, onUse, onPreview }) {
  return (
    <div className="card card-hover flex flex-col p-5">
      <button onClick={onPreview} className="mb-4 flex h-28 items-center justify-center rounded-xl bg-bg" aria-label={`Preview ${template.title}`}><TypeIcon type={template.type} size={28} /></button>
      <div className="flex items-center justify-between"><h3 className="text-base">{template.title}</h3><span className="text-xs text-muted">{TYPE_META[template.type].label}</span></div>
      <p className="mt-1 flex-1 text-sm text-muted">{template.description}</p>
      <div className="mt-4 flex gap-2"><button className="btn-primary flex-1" onClick={onUse}>Use template</button><button className="btn-ghost" onClick={onPreview}>Preview</button></div>
    </div>
  );
}
