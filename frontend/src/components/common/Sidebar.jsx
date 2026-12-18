import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Sparkles, FileText, FileType, Presentation, FileSearch, FolderOpen, LayoutTemplate, Settings, CircleHelp, X } from 'lucide-react';

const main = [
  ['Dashboard', '/', LayoutDashboard], ['AI Writer', '/ai-writer', Sparkles], ['Word Studio', '/word-studio', FileText],
  ['PDF Studio', '/pdf-studio', FileType], ['Presentation Studio', '/presentation-studio', Presentation],
  ['File Analyzer', '/file-analyzer', FileSearch], ['My Workspace', '/workspace', FolderOpen], ['Templates', '/templates', LayoutTemplate]
];
const bottom = [['Settings', '/settings', Settings], ['Help', '/help', CircleHelp]];

const Item = ([name, to, Icon], onNavigate) => (
  <NavLink key={to} to={to} end={to === '/'} onClick={onNavigate}
    className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-bg hover:text-heading'}`}>
    <Icon size={18} />{name}
  </NavLink>
);

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-heading/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-white p-4 transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-6 flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white"><Sparkles size={18} /></div>
            <span className="font-semibold leading-tight">Personal<br />AI Studio</span>
          </div>
          <button className="rounded-lg p-1.5 text-muted hover:bg-bg lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main">{main.map((i) => Item(i, onClose))}</nav>
        <nav className="space-y-1 border-t border-line pt-3" aria-label="Secondary">{bottom.map((i) => Item(i, onClose))}</nav>
      </aside>
    </>
  );
}
