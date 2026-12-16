import { useState } from 'react'
import { CircleCheck, Upload } from 'lucide-react'
import Modal from '../../components/ui/Modal'
import Field from '../../components/ui/Field'
import { EXPENSE_CATEGORIES, EXPENSE_METHODS } from '../../constants/options'
import { today } from '../../utils/format'

export default function ExpenseModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState(initial || { date: today, category: 'Materials', description: '', vendor: '', amount: '', paidAmount: '', method: 'UPI', status: 'Paid', billName: '', notes: '' })
  const [fileError, setFileError] = useState('')
  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  const fileChanged = e => {
    const file = e.target.files?.[0]; if (!file) return
    if (file.size > 4 * 1024 * 1024) { setFileError('Please choose an image or PDF under 4 MB.'); return }
    set('billFile', file); set('billName', file.name); setFileError('')
  }
  const submit = e => {
    e.preventDefault()
    const amount = Number(form.amount), paidAmount = Number(form.paidAmount || 0)
    if (!form.description.trim() || !amount || amount < 0 || paidAmount < 0 || paidAmount > amount) { setFileError('Check the description and amounts. Paid cannot exceed the bill amount.'); return }
    const status = paidAmount === 0 ? 'Unpaid' : paidAmount >= amount ? 'Paid' : 'Partially paid'
    onSave({ ...form, amount, paidAmount, status })
  }
  return <Modal title={initial ? 'Edit expense' : 'Add daily expense'} onClose={onClose}><form onSubmit={submit}><div className="form-grid"><Field label="Date"><input type="date" required value={form.date} onChange={e=>set('date',e.target.value)}/></Field><Field label="Category"><select value={form.category} onChange={e=>set('category',e.target.value)}>{EXPENSE_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field><Field label="Description"><input required placeholder="e.g. Cement purchase" value={form.description} onChange={e=>set('description',e.target.value)}/></Field><Field label="Vendor / supplier"><input placeholder="Supplier or contractor name" value={form.vendor} onChange={e=>set('vendor',e.target.value)}/></Field><Field label="Bill amount (₹)"><input type="number" min="0" required value={form.amount} onChange={e=>set('amount',e.target.value)}/></Field><Field label="Amount paid (₹)"><input type="number" min="0" value={form.paidAmount} onChange={e=>set('paidAmount',e.target.value)}/></Field><Field label="Payment method"><select value={form.method} onChange={e=>set('method',e.target.value)}>{EXPENSE_METHODS.map(m=><option key={m}>{m}</option>)}</select></Field><Field label="Notes"><input value={form.notes} onChange={e=>set('notes',e.target.value)} placeholder="Optional details"/></Field></div><label className="upload-zone"><Upload size={21}/><strong>{form.billName || 'Upload bill image or PDF'}</strong><span>PNG, JPG or PDF · Maximum 4 MB</span><input type="file" accept="image/*,application/pdf" onChange={fileChanged}/></label>{fileError && <p className="error-text">{fileError}</p>}{form.billFile && <div className="file-attached"><CircleCheck size={15}/> Bill attached: {form.billName}</div>}<div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit">Save expense</button></div></form></Modal>
}
