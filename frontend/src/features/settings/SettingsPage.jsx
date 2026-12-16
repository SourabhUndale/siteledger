import { useEffect, useState } from 'react'
import Field from '../../components/ui/Field'
import { PROJECT_STATUSES } from '../../constants/options'

export default function SettingsPage({ project, onSave }) {
  const [form, setForm] = useState(project)
  useEffect(() => setForm(project), [project])
  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  return <section className="panel page-panel settings-form"><div className="panel-heading"><div><h2>Project settings</h2><p>Update the basic details used in your dashboard and client preview</p></div></div><div className="form-grid"><Field label="Project name"><input value={form.name} onChange={e=>set('name',e.target.value)}/></Field><Field label="Client name"><input value={form.client} onChange={e=>set('client',e.target.value)}/></Field><Field label="Project location"><input value={form.location} onChange={e=>set('location',e.target.value)}/></Field><Field label="Contract value (₹)"><input type="number" min="0" value={form.contractValue} onChange={e=>set('contractValue',Number(e.target.value))}/></Field><Field label="Start date"><input type="date" value={form.startDate} onChange={e=>set('startDate',e.target.value)}/></Field><Field label="Status"><select value={form.status} onChange={e=>set('status',e.target.value)}>{PROJECT_STATUSES.map(s=><option key={s}>{s}</option>)}</select></Field></div><button className="btn btn-primary" onClick={()=>onSave(form)}>Save project details</button></section>
}
