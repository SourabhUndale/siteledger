import { useEffect, useState } from 'react'
import { apiBlob } from '../../services/api'
import { FileText, Images } from 'lucide-react'
import { money, dateLabel } from '../../utils/format'

function BillPreview({ projectId, expense }) {
  const [url, setUrl] = useState('')
  const isImage = expense.billType?.startsWith('image/')
  useEffect(() => {
    if (!isImage) return
    let objectUrl = '', gone = false
    apiBlob(`/projects/${projectId}/expenses/${expense.id}/bill`)
      .then(blob => { if (!gone) setUrl(objectUrl = URL.createObjectURL(blob)) })
      .catch(() => {})
    return () => { gone = true; URL.revokeObjectURL(objectUrl) }
  }, [projectId, expense.id, expense.version, isImage])
  return url ? <img src={url} alt={expense.billName}/> : <div className="bill-placeholder"><FileText size={30}/><span>{expense.billName}</span></div>
}

export default function BillsPage({ data }) {
  const bills = data.expenses.filter(e => e.billName)
  return <section className="panel page-panel"><div className="panel-heading"><div><h2>Bill gallery</h2><p>Receipts and supporting documents attached to expenses</p></div><span className="record-count">{bills.length} attachments</span></div>{bills.length ? <div className="bill-grid">{bills.map(b=><div className="bill-card" key={b.id}><BillPreview projectId={data.project.id} expense={b}/><div><strong>{b.description}</strong><small>{dateLabel(b.date)} · {money(b.amount)}</small></div></div>)}</div> : <div className="empty-state"><Images size={32}/><strong>No bills uploaded yet</strong><span>Attach a bill while creating an expense to see it here.</span></div>}</section>
}
