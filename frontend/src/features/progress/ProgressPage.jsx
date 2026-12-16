import { useEffect, useState } from 'react'
import { PROJECT_STAGES } from '../../constants/options'

export default function ProgressPage({ project, onSave }) {
  const [done, setDone] = useState(project.completedStages || [])
  useEffect(() => { setDone(project.completedStages || []) }, [project.completedStages])
  const toggle = stage => {
    const next = done.includes(stage) ? done.filter(s=>s!==stage) : [...done, stage]
    setDone(next); onSave({ completedStages: next })
  }
  return <section className="panel page-panel"><div className="panel-heading"><div><h2>Project progress</h2><p>Mark construction stages as they are completed</p></div><span className="status-pill"><i/>{Math.round(done.length/PROJECT_STAGES.length*100)}% complete</span></div><div className="stage-progress"><div className="progress-track"><div style={{width:`${done.length/PROJECT_STAGES.length*100}%`}}/></div></div><div className="stage-list">{PROJECT_STAGES.map((s,i)=><label className="stage-row" key={s}><input type="checkbox" checked={done.includes(s)} onChange={()=>toggle(s)}/><span className="stage-number">{String(i+1).padStart(2,'0')}</span><span>{s}</span><small>{done.includes(s) ? 'Completed' : 'Pending'}</small></label>)}</div><p className="helper-text">Progress is stored locally and can be shown in Client View.</p></section>
}
