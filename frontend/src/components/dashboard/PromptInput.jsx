import { useState } from 'react';
import { Sparkles } from 'lucide-react';

export default function PromptInput({ onSubmit, placeholder }) {
  const [v, setV] = useState('');
  return (
    <div className="card p-3">
      <textarea value={v} onChange={(e) => setV(e.target.value)} rows={3} placeholder={placeholder}
        className="w-full resize-none rounded-xl bg-transparent p-3 text-base placeholder:text-muted/70 focus:outline-none" aria-label="Describe what to create" />
      <div className="flex items-center justify-between px-2 pb-1">
        <span className="text-xs text-muted">Mock generation until the backend is connected</span>
        <button className="btn-primary" disabled={!v.trim()} onClick={() => onSubmit(v.trim())}><Sparkles size={16} />Create with AI</button>
      </div>
    </div>
  );
}
