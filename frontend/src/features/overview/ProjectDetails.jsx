import { Building2, Pencil } from 'lucide-react'
import { money, dateLabel } from '../../utils/format'

export default function ProjectDetails({ project, pending, onEdit }) {
  return <section className="panel project-card"><div className="panel-heading"><div><h2>Project details</h2><p>Current project information</p></div><button className="more-btn" onClick={onEdit}><Pencil size={16}/></button></div><div className="project-detail-title"><div className="project-detail-icon"><Building2 size={22}/></div><div><strong>{project.name}</strong><small>{project.location || 'Location not added'}</small></div><span className="status-pill"><i/>{project.status}</span></div><div className="detail-grid"><div><small>Client</small><strong>{project.client || 'Not specified'}</strong></div><div><small>Project value</small><strong>{money(project.contractValue)}</strong></div><div><small>Start date</small><strong>{dateLabel(project.startDate)}</strong></div><div><small>Pending collection</small><strong>{money(pending)}</strong></div></div></section>
}
