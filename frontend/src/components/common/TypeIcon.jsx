import { FileText, FileType, Presentation, Sparkles } from 'lucide-react';

export const TYPE_META = {
  word: { label: 'Word', icon: FileText, tone: 'bg-blue-50 text-blue-600', route: '/word-studio' },
  pdf: { label: 'PDF', icon: FileType, tone: 'bg-red-50 text-danger', route: '/pdf-studio' },
  ppt: { label: 'PowerPoint', icon: Presentation, tone: 'bg-orange-50 text-warning', route: '/presentation-studio' },
  writer: { label: 'AI Writer', icon: Sparkles, tone: 'bg-primary-soft text-primary', route: '/ai-writer' }
};
export default function TypeIcon({ type, size = 20 }) {
  const m = TYPE_META[type] || TYPE_META.word; const I = m.icon;
  return <div className={`inline-flex rounded-xl p-2.5 ${m.tone}`}><I size={size} /></div>;
}
