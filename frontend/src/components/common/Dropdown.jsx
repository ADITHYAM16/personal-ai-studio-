import { useEffect, useRef, useState } from 'react';

export default function Dropdown({ trigger, children, align = 'right', width = 'w-56' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, []);
  return (
    <div className="relative" ref={ref}>
      <div onClick={() => setOpen((o) => !o)}>{trigger(open)}</div>
      {open && (
        <div onClick={() => setOpen(false)} className={`absolute z-40 mt-2 ${width} ${align === 'right' ? 'right-0' : 'left-0'} card p-1.5 shadow-lift`}>
          {children}
        </div>
      )}
    </div>
  );
}
export const DropdownItem = ({ icon: Icon, children, onClick, danger }) => (
  <button onClick={onClick} className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-bg ${danger ? 'text-danger' : 'text-heading'}`}>
    {Icon && <Icon size={16} />}{children}
  </button>
);
