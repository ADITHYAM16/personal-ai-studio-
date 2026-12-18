export default function StatCard({ icon: Icon, label, value, tone = 'text-primary bg-primary-soft' }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`rounded-xl p-3 ${tone}`}><Icon size={20} /></div>
      <div><div className="text-2xl font-semibold">{value}</div><div className="text-sm text-muted">{label}</div></div>
    </div>
  );
}
