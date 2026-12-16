import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import { PAYMENT_METHODS } from '../../constants/options'
import { today } from '../../utils/format'

export default function PaymentModal({ onClose, onSave }) {
  const [form,setForm]=useState({date:today,amount:'',method:'UPI',reference:'',note:''})
  const set=(k,v)=>setForm(f=>({...f,[k]:v}))
  return <Modal title="Record client payment" onClose={onClose}><form onSubmit={e=>{e.preventDefault();if(Number(form.amount)>0)onSave({...form,amount:Number(form.amount)})}}><div className="form-grid"><Field label="Payment date"><input type="date" required value={form.date} onChange={e=>set('date',e.target.value)}/></Field><Field label="Amount received (₹)"><input type="number" min="1" required value={form.amount} onChange={e=>set('amount',e.target.value)}/></Field><Field label="Payment method"><select value={form.method} onChange={e=>set('method',e.target.value)}>{PAYMENT_METHODS.map(m=><option key={m}>{m}</option>)}</select></Field><Field label="Reference number"><input value={form.reference} onChange={e=>set('reference',e.target.value)} placeholder="Transaction ID (optional)"/></Field><Field label="Notes"><input value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Optional note"/></Field></div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit">Save payment</button></div></form></Modal>
}
