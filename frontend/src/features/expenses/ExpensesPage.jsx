import { Filter, Plus } from 'lucide-react'
import ExpenseTable from './ExpenseTable'

export default function ExpensesPage({ data, query, categoryFilter, setCategoryFilter, onAdd, onEdit, onDelete, canEdit }) {
  const filtered = data.expenses.filter(e => (categoryFilter === 'All' || e.category === categoryFilter) && `${e.description} ${e.vendor} ${e.category}`.toLowerCase().includes(query.toLowerCase()))
  const categories = ['All', ...new Set(data.expenses.map(e => e.category))]
  return <section className="panel page-panel"><div className="panel-heading"><div><h2>Expense register</h2><p>All project expenses and supplier bills</p></div><button className="btn btn-primary" onClick={onAdd}><Plus size={16}/> Add expense</button></div><div className="table-toolbar"><div className="filter-label"><Filter size={15}/> Filter by category</div><select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select><span className="record-count">{filtered.length} records</span></div><ExpenseTable expenses={filtered} onEdit={onEdit} onDelete={onDelete} canEdit={canEdit}/></section>
}
