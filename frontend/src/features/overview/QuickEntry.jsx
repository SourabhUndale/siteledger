import { Plus, Wallet } from 'lucide-react'

export default function QuickEntry({ onAddExpense, onViewPayments }) {
  return <section className="quick-card"><div><span className="quick-icon"><Plus size={19}/></span><h2>Quick entry</h2><p>Keep your project records up to date by adding a new transaction.</p></div><button className="btn btn-primary" onClick={onAddExpense}><Plus size={16}/> Record an expense</button><button className="btn btn-secondary full-btn" onClick={onViewPayments}><Wallet size={16}/> View client payments</button></section>
}
