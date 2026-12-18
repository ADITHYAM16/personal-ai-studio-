import { Link, useNavigate } from 'react-router-dom';
import { FileText, FileType, Presentation, FolderOpen, FileSearch, Inbox, Sparkles, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext.jsx';
import PromptInput from '../components/dashboard/PromptInput.jsx';
import QuickCreateCard from '../components/dashboard/QuickCreateCard.jsx';
import RecentProjects from '../components/dashboard/RecentProjects.jsx';
import StatCard from '../components/common/StatCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import LoadingState from '../components/common/LoadingState.jsx';
import TypeIcon from '../components/common/TypeIcon.jsx';
import { downloadById } from '../services/documentService.js';
import { errMsg } from '../services/api.js';
import { formatDate } from '../utils/helpers.js';

const DOC_TYPE_MAP = { docx: 'word', pdf: 'pdf', pptx: 'ppt' };

export default function Dashboard() {
  const { projects, documents, generations, dataLoading, settings, authUser } = useApp();
  const nav = useNavigate();
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const displayName = authUser?.user_metadata?.full_name || settings.name || authUser?.email?.split('@')[0] || 'Creator';
  const docCount = (t) => documents.filter((d) => d.document_type === t).length;

  const handleDownload = async (doc) => {
    try {
      await downloadById(doc.id, `${doc.title || 'document'}.${doc.document_type || 'bin'}`);
      toast.success('Document downloaded');
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl">{greet}, {displayName.split(' ')[0]}</h1>
        <p className="mt-1 text-muted">What would you like to create today?</p>
        <div className="mt-5">
          <PromptInput
            placeholder="Describe a document, report, or presentation. For example: a one-page summary of our Q3 results for the leadership team."
            onSubmit={(prompt) => nav('/ai-writer', { state: { prompt } })}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <QuickCreateCard type="word" title="Word document" text="Write and format a .docx" to="/word-studio" />
        <QuickCreateCard type="pdf" title="PDF" text="Lay out a printable PDF" to="/pdf-studio" />
        <QuickCreateCard type="ppt" title="Presentation" text="Build slides from a topic" to="/presentation-studio" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={FolderOpen} label="Total projects" value={projects.length} />
        <StatCard icon={FileText} label="Total documents" value={documents.length} />
        <StatCard icon={FileText} label="Word (.docx)" value={docCount('docx')} tone="bg-blue-50 text-blue-600" />
        <StatCard icon={FileType} label="PDF (.pdf)" value={docCount('pdf')} tone="bg-red-50 text-danger" />
        <StatCard icon={Presentation} label="PowerPoint (.pptx)" value={docCount('pptx')} tone="bg-orange-50 text-warning" />
      </div>

      {dataLoading && projects.length === 0 && documents.length === 0 ? (
        <div className="card"><LoadingState text="Loading your Supabase workspace…" /></div>
      ) : projects.length === 0 && documents.length === 0 && generations.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="Your workspace is empty"
          text="Create your first document with AI Writer or start from a template."
          action={<div className="flex gap-2"><Link to="/ai-writer" className="btn-primary">Open AI Writer</Link><Link to="/templates" className="btn-ghost">Browse templates</Link></div>}
        />
      ) : (
        <>
          {projects.length > 0 && <RecentProjects projects={projects.slice(0, 3)} />}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg">Recent documents</h2>
                <Link to="/workspace" className="text-sm font-medium text-primary">View all</Link>
              </div>
              {documents.length === 0 ? (
                <p className="text-sm text-muted">Exported DOCX, PDF, and PPTX files will appear here.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {documents.slice(0, 4).map((d) => (
                    <li key={d.id} className="flex items-center gap-3 py-3">
                      <TypeIcon type={DOC_TYPE_MAP[d.document_type] || 'word'} size={16} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{d.title}</div>
                        <div className="text-xs text-muted">{(d.document_type || '').toUpperCase()} · {formatDate(d.created_at)}</div>
                      </div>
                      <button className="btn-ghost !px-2.5 !py-1.5 text-xs" onClick={() => handleDownload(d)} aria-label={`Download ${d.title}`}>
                        <Download size={14} />Download
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg">Recent AI generations</h2>
                <Link to="/ai-writer" className="text-sm font-medium text-primary">AI Writer</Link>
              </div>
              {generations.length === 0 ? (
                <p className="text-sm text-muted">Your Gemini AI generation history will appear here.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {generations.slice(0, 4).map((g) => (
                    <li key={g.id} className="flex items-center gap-3 py-3">
                      <div className="rounded-xl bg-primary-soft p-2 text-primary"><Sparkles size={16} /></div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{g.prompt}</div>
                        <div className="text-xs text-muted">
                          {g.generation_type || 'general'} · {g.model_name || 'gemini'} · {g.status} · {formatDate(g.created_at)}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      <Link to="/file-analyzer" className="card card-hover flex items-center gap-4 p-5">
        <div className="rounded-xl bg-primary-soft p-3 text-primary"><FileSearch size={20} /></div>
        <div>
          <div className="font-medium">Analyze an existing file</div>
          <div className="text-sm text-muted">Upload a PDF, DOCX, or TXT to summarize it or turn it into a new document.</div>
        </div>
      </Link>
    </div>
  );
}
