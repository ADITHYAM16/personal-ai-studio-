import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronRight, Menu, Plus, FileText, FileType, Presentation, Sparkles, Settings, CircleHelp } from 'lucide-react';
import SearchBar from './SearchBar.jsx';
import Dropdown, { DropdownItem } from './Dropdown.jsx';
import { notifications } from '../../data/mock.js';
import { useApp } from '../../context/AppContext.jsx';

const TITLES = { '/': 'Dashboard', '/ai-writer': 'AI Writer', '/word-studio': 'Word Studio', '/pdf-studio': 'PDF Studio', '/presentation-studio': 'Presentation Studio', '/file-analyzer': 'File Analyzer', '/workspace': 'My Workspace', '/templates': 'Templates', '/settings': 'Settings', '/help': 'Help' };

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const { settings } = useApp();
  const [q, setQ] = useState('');
  const title = TITLES[pathname] || 'Dashboard';
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
      <button className="rounded-lg p-2 text-muted hover:bg-bg lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></button>
      <div className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
        <span className="text-muted">Studio</span><ChevronRight size={14} className="text-muted" /><span className="truncate font-semibold">{title}</span>
      </div>
      <SearchBar className="ml-auto w-full max-w-xs sm:ml-6" value={q} onChange={setQ} placeholder="Search projects"
        onSubmit={(v) => { nav(`/workspace${v ? `?q=${encodeURIComponent(v)}` : ''}`); }} />
      <Dropdown width="w-72" trigger={() => (
        <button className="relative rounded-xl border border-line p-2.5 text-muted hover:bg-bg" aria-label="Notifications"><Bell size={18} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-danger" /></button>)}>
        <div className="px-3 py-2 text-sm font-semibold">Notifications</div>
        {notifications.map((n) => <div key={n.id} className="rounded-lg px-3 py-2 text-sm hover:bg-bg">{n.text}<div className="text-xs text-muted">{n.time}</div></div>)}
      </Dropdown>
      <Dropdown trigger={() => (
        <button className="btn-primary hidden !px-3.5 sm:inline-flex"><Plus size={16} />Quick create</button>)}>
        <DropdownItem icon={Sparkles} onClick={() => nav('/ai-writer')}>AI Writer</DropdownItem>
        <DropdownItem icon={FileText} onClick={() => nav('/word-studio')}>Word document</DropdownItem>
        <DropdownItem icon={FileType} onClick={() => nav('/pdf-studio')}>PDF</DropdownItem>
        <DropdownItem icon={Presentation} onClick={() => nav('/presentation-studio')}>Presentation</DropdownItem>
      </Dropdown>
      <Dropdown trigger={() => (
        <button className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-sm font-semibold text-primary" aria-label="Profile">
          {settings.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}</button>)}>
        <div className="px-3 py-2 text-sm"><div className="font-semibold">{settings.name}</div><div className="text-xs text-muted">Personal workspace</div></div>
        <DropdownItem icon={Settings} onClick={() => nav('/settings')}>Settings</DropdownItem>
        <DropdownItem icon={CircleHelp} onClick={() => nav('/help')}>Help</DropdownItem>
      </Dropdown>
    </header>
  );
}
