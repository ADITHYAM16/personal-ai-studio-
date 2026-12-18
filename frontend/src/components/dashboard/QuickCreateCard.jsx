import { Link } from 'react-router-dom';
import TypeIcon from '../common/TypeIcon.jsx';

export default function QuickCreateCard({ type, title, text, to }) {
  return (
    <Link to={to} className="card card-hover flex items-center gap-4 p-5">
      <TypeIcon type={type} size={22} /><div><div className="font-medium">{title}</div><div className="text-sm text-muted">{text}</div></div>
    </Link>
  );
}
