import { Link, useNavigate } from 'react-router-dom';
import DocumentCard from '../documents/DocumentCard.jsx';
import { TYPE_META } from '../common/TypeIcon.jsx';

export default function RecentProjects({ projects }) {
  const nav = useNavigate();
  return (
    <section>
      <div className="mb-3 flex items-center justify-between"><h2 className="text-lg">Recent projects</h2><Link to="/workspace" className="text-sm font-medium text-primary">View all</Link></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => <DocumentCard key={p.id} project={p} onOpen={() => nav(`${TYPE_META[p.type].route}?id=${p.id}`)} />)}
      </div>
    </section>
  );
}
