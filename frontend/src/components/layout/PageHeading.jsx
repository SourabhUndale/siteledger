import { Download, Plus } from 'lucide-react'

export default function PageHeading({ canBackup, page, pageTitle, status, onExport, onAddExpense }) {
  return <div className="page-heading">
      <div><div className="eyebrow">PROJECT WORKSPACE <span>•</span> {status.toUpperCase()}</div><h1>{page === 'overview' ? 'Project overview' : pageTitle}</h1><p>Keep track of your project finances and daily activity.</p></div>
      <div className="heading-actions">{canBackup && <button className="btn btn-secondary" onClick={onExport}><Download size={16}/> Export backup</button>}<button className="btn btn-primary" onClick={onAddExpense}><Plus size={17}/> Add expense</button></div>
    </div>
}
