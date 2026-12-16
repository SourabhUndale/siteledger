export default function StatCard({ label, value, icon: Icon, tone, detail }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>
}
