import { EllipsisVertical, Pencil, Trash2, Download, FolderOpen } from 'lucide-react';
import TypeIcon, { TYPE_META } from '../common/TypeIcon.jsx';
import Dropdown, { DropdownItem } from '../common/Dropdown.jsx';
import { formatDate, stripHtml } from '../../utils/helpers.js';

export default function DocumentCard({ project, view = 'grid', onOpen, onRename, onDelete, onDownload }) {
  const meta = TYPE_META[project.type] || TYPE_META.word;
  const preview = project.type === 'ppt' ? `${project.slides?.length || 0} slides` : stripHtml(project.content).slice(0, 110);
  const menu = onRename && (
    <Dropdown trigger={() => <button className="rounded-lg p-1.5 text-muted hover:bg-bg" aria-label="Project actions"><EllipsisVertical size={18} /></button>}>
      <DropdownItem icon={FolderOpen} onClick={onOpen}>Open</DropdownItem>
      <DropdownItem icon={Pencil} onClick={onRename}>Rename</DropdownItem>
      <DropdownItem icon={Download} onClick={onDownload}>Download</DropdownItem>
      <DropdownItem icon={Trash2} danger onClick={onDelete}>Delete</DropdownItem>
    </Dropdown>
  );
  if (view === 'list') return (
    <div className="card card-hover flex items-center gap-4 p-4">
      <button onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-4 text-left"><TypeIcon type={project.type} />
        <div className="min-w-0"><div className="truncate font-medium">{project.title}</div><div className="text-xs text-muted">{meta.label} · {formatDate(project.updatedAt)}</div></div></button>
      {menu}
    </div>
  );
  return (
    <div className="card card-hover flex flex-col p-5">
      <div className="mb-4 flex items-start justify-between"><TypeIcon type={project.type} />{menu}</div>
      <button onClick={onOpen} className="flex-1 text-left">
        <div className="font-medium">{project.title}</div>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{preview}</p>
      </button>
      <div className="mt-4 text-xs text-muted">{meta.label} · Edited {formatDate(project.updatedAt)}</div>
    </div>
  );
}
