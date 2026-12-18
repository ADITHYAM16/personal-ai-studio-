import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatBytes } from '../../utils/helpers.js';

// Validates type + size, then hands valid File objects to onFiles.
export default function FileUpload({ onFiles, accept = ['pdf', 'docx', 'txt'], maxMB = 10, multiple = true, label }) {
  const input = useRef(null);
  const [drag, setDrag] = useState(false);
  const handle = (list) => {
    const ok = [];
    [...list].forEach((f) => {
      const ext = f.name.split('.').pop().toLowerCase();
      if (!accept.includes(ext)) toast.error(`${f.name}: unsupported type. Use ${accept.join(', ').toUpperCase()}.`);
      else if (f.size > maxMB * 1048576) toast.error(`${f.name} is ${formatBytes(f.size)}. Maximum is ${maxMB} MB.`);
      else if (f.size === 0) toast.error(`${f.name} is empty.`);
      else ok.push(f);
    });
    if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1));
  };
  return (
    <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      onClick={() => input.current.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && input.current.click()}
      className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${drag ? 'border-primary bg-primary-soft' : 'border-line bg-white hover:border-primary/60'}`}>
      <UploadCloud className="mb-3 text-primary" size={30} />
      <p className="text-sm font-medium">{label || 'Drag and drop files here, or click to browse'}</p>
      <p className="mt-1 text-xs text-muted">{accept.join(', ').toUpperCase()} up to {maxMB} MB</p>
      <input ref={input} type="file" hidden multiple={multiple} accept={accept.map((a) => '.' + a).join(',')}
        onChange={(e) => { handle(e.target.files); e.target.value = ''; }} />
    </div>
  );
}
