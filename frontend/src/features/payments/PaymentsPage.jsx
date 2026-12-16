import { Plus } from 'lucide-react'
import { money, dateLabel } from '../../utils/format'

export default function PaymentsPage({ canAdd, data, onAdd }) {
  const total = data.payments.reduce((s,p) => s + Number(p.amount), 0)
  return <section className="panel page-panel"><div className="panel-heading"><div><h2>Client payment history</h2><p>Track money received against this project</p></div>{canAdd && <button className="btn btn-primary" onClick={onAdd}><Plus size={16}/> Record payment</button>}</div><div className="payment-summary"><span>Total received</span><strong>{money(total)}</strong><small>Across {data.payments.length} recorded payments</small></div><div className="table-scroll"><table className="data-table"><thead><tr><th>PAYMENT DATE</th><th>REFERENCE</th><th>PAYMENT METHOD</th><th>NOTES</th><th>AMOUNT RECEIVED</th></tr></thead><tbody>{[...data.payments].sort((a,b)=>b.date.localeCompare(a.date)).map(p=><tr key={p.id}><td>{dateLabel(p.date)}</td><td><strong>{p.reference || '—'}</strong></td><td>{p.method}</td><td>{p.note || '—'}</td><td className="amount-cell positive">{money(p.amount)}</td></tr>)}</tbody></table></div>{!data.payments.length && <div className="empty-state">No payments recorded yet.</div>}</section>
}
