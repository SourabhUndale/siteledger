import { MoreHorizontal, ShieldCheck } from 'lucide-react'
import { money } from '../../utils/format'

export default function FundPanel({ totals }) {
  return <section className="panel fund-panel">
    <div className="panel-heading"><div><h2>Fund utilisation</h2><p>Client funds overview</p></div><button className="more-btn"><MoreHorizontal size={19}/></button></div>
    <div className="fund-number">{money(totals.spent)}<small>utilised from {money(totals.received)}</small></div>
    <div className="progress-track"><div style={{ width: `${Math.min(100, totals.received > 0 ? totals.spent / totals.received * 100 : 0)}%` }}/></div>
    <div className="progress-labels"><span>0%</span><strong>{totals.received > 0 ? Math.round(totals.spent / totals.received * 100) : 0}% utilised</strong><span>100%</span></div>
    <div className="fund-breakdown"><div><span><i className="break-dot spent"/>Amount utilised</span><strong>{money(totals.spent)}</strong></div><div><span><i className="break-dot remaining"/>Available funds</span><strong>{money(totals.available)}</strong></div></div>
    <div className="fund-note"><ShieldCheck size={15}/> Calculated from recorded payments and paid expenses.</div>
  </section>
}
