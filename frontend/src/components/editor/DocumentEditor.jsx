import { useEffect, useRef } from 'react';
import { Bold, Italic, Underline, Heading1, Heading2, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Undo2, Redo2 } from 'lucide-react';

const tools = [
  [Bold, 'bold'], [Italic, 'italic'], [Underline, 'underline'], [Heading1, 'formatBlock', 'H1'], [Heading2, 'formatBlock', 'H2'],
  [List, 'insertUnorderedList'], [ListOrdered, 'insertOrderedList'], [AlignLeft, 'justifyLeft'], [AlignCenter, 'justifyCenter'], [AlignRight, 'justifyRight'],
  [Undo2, 'undo'], [Redo2, 'redo']
];

// Lightweight rich-text editor (contentEditable). Swap for TipTap later if desired.
export default function DocumentEditor({ value, onChange, font = 'Calibri', size = 12, minHeight = 420 }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value || ''; }, [value]);
  const exec = (cmd, arg) => { ref.current.focus(); document.execCommand(cmd, false, arg); onChange(ref.current.innerHTML); };
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap gap-1 border-b border-line bg-bg/60 p-2">
        {tools.map(([Icon, cmd, arg], i) => (
          <button key={i} onMouseDown={(e) => e.preventDefault()} onClick={() => exec(cmd, arg)} className="rounded-lg p-2 text-muted hover:bg-white hover:text-heading" aria-label={cmd}><Icon size={16} /></button>
        ))}
      </div>
      <div ref={ref} contentEditable suppressContentEditableWarning onInput={() => onChange(ref.current.innerHTML)}
        className="doc-body overflow-auto bg-white p-6" style={{ fontFamily: font, fontSize: `${size}pt`, minHeight }} aria-label="Document editor" />
    </div>
  );
}
