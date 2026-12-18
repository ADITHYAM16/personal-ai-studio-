import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, onSubmit, placeholder = 'Search…', className = '' }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit?.(value); }} className={`relative ${className}`} role="search">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
      <input className="input pl-10" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </form>
  );
}
