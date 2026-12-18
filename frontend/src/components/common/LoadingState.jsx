import { Loader2 } from 'lucide-react';

export default function LoadingState({ text = 'Working…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-muted" role="status">
      <Loader2 className="animate-spin text-primary" size={28} />{text}
    </div>
  );
}
