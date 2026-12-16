import { useRef, useState } from 'react'
import * as siteApi from '../services/siteApi'
import OverviewPage from '../features/overview/OverviewPage'
import ExpensesPage from '../features/expenses/ExpensesPage'
import ExpenseModal from '../features/expenses/ExpenseModal'
import PaymentsPage from '../features/payments/PaymentsPage'
import PaymentModal from '../features/payments/PaymentModal'
import BillsPage from '../features/bills/BillsPage'
import ProgressPage from '../features/progress/ProgressPage'
import ReportsPage from '../features/reports/ReportsPage'
import SettingsPage from '../features/settings/SettingsPage'
import ClientPreview from '../features/client-view/ClientPreview'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import PageHeading from '../components/layout/PageHeading'
import Toast from '../components/ui/Toast'
import { useSiteData } from '../hooks/useSiteData'
import { useToast } from '../hooks/useToast'
import { exportBackup, importBackup } from '../services/backup'
import { navItems } from './navigation'

export default function App({ user, onLogout }) {
  const { data, totals, error, reload } = useSiteData()
  const [page, setPage] = useState('overview')
  const [mode, setMode] = useState('admin')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [modal, setModal] = useState('')
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [toast, setToast] = useToast()
  const importRef = useRef(null)

  const pageTitle = navItems.find(n => n.id === page)?.label || 'Overview'
  const openNewExpense = () => { setEditing(null); setModal('expense') }
  const openEditExpense = expense => { setEditing(expense); setModal('expense') }
  const closeModal = () => { setModal(''); setEditing(null) }
  const can = permission => user.permissions.includes(permission)
  // every write goes to the server, then the screen reloads what the server actually stored
  const run = async (action, message) => {
    try { await action(); if (message) setToast(message); return true }
    catch (err) { setToast(err.message); return false }
    finally { await reload() }
  }
  const pid = data?.project.id
  const download = () => run(async () => exportBackup(await siteApi.getBackup(pid)))

  const handleSaveExpense = async ({ billFile, ...item }) => {
    let saved
    const ok = await run(async () => { saved = await siteApi.saveExpense(pid, item, editing) }, editing ? 'Expense updated' : 'Expense added')
    if (!ok) return // keep the form open so nothing typed is lost
    closeModal()
    if (billFile) await run(() => siteApi.uploadBill(pid, saved.id, billFile))
  }
  const handleAddPayment = async item => { if (await run(() => siteApi.addPayment(pid, item), 'Payment recorded')) setModal('') }
  const handleDeleteExpense = id => {
    if (confirm('Delete this expense record?')) run(() => siteApi.removeExpense(pid, id), 'Expense deleted')
  }
  const saveStages = ({ completedStages }) => run(() => siteApi.saveProgress(pid, completedStages))
  const saveSettings = patch => run(() => siteApi.updateProject(pid, patch), 'Project details saved')
  const toggleMode = () => {
    setMode(mode === 'admin' ? 'client' : 'admin')
    setToast(mode === 'admin' ? 'Client preview enabled' : 'Admin mode enabled')
  }
  const handleImport = async e => {
    const input = e.target
    const file = input.files?.[0]; if (!file) return
    await run(async () => siteApi.restoreBackup(pid, await importBackup(file)), 'Backup restored successfully')
    input.value = ''
  }

  if (!data) return error
    ? <div className="empty-state"><strong>{error}</strong><button className="btn btn-secondary" onClick={reload}>Try again</button><button className="btn btn-secondary" onClick={onLogout}>Sign out</button></div>
    : null
  if (user.role === 'client') return <ClientPreview data={data} totals={totals} onBack={onLogout} backLabel="Sign out"/>

  return <div className="app-shell">
    <Sidebar user={user} onLogout={onLogout} showSettings={can('project:update')} open={sidebarOpen} page={page} projectName={data.project.name} expenseCount={data.expenses.length} onNavigate={setPage} onClose={() => setSidebarOpen(false)}/>

    {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
    <main className="main-area">
      <Topbar pageTitle={pageTitle} query={query} onQueryChange={setQuery} mode={mode} onToggleMode={toggleMode} onNotify={setToast} onMenuOpen={() => setSidebarOpen(true)}/>

      {mode === 'client' ? <ClientPreview data={data} totals={totals} onBack={() => setMode('admin')}/> :
        <div className="content">
          <PageHeading canBackup={can('backup:manage')} page={page} pageTitle={pageTitle} status={data.project.status} onExport={download} onAddExpense={openNewExpense}/>

          {page === 'overview' && <OverviewPage data={data} totals={totals} onNavigate={setPage} onAddExpense={() => setModal('expense')}/>}
          {page === 'expenses' && <ExpensesPage data={data} query={query} categoryFilter={categoryFilter} setCategoryFilter={setCategoryFilter} onAdd={openNewExpense} onEdit={openEditExpense} onDelete={can('expense:delete') ? handleDeleteExpense : undefined} canEdit={e => user.role === 'admin' || e.createdBy === user.id}/>}
          {page === 'payments' && <PaymentsPage data={data} canAdd={can('payment:write')} onAdd={() => setModal('payment')}/>}
          {page === 'bills' && <BillsPage data={data}/>}
          {page === 'progress' && <ProgressPage project={data.project} onSave={saveStages}/>}
          {page === 'reports' && <ReportsPage canBackup={can('backup:manage')} data={data} totals={totals} onExport={download} onImport={() => importRef.current?.click()}/>}
          {page === 'settings' && <SettingsPage project={data.project} onSave={saveSettings}/>}
        </div>
      }
    </main>

    <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImport}/>
    {modal === 'expense' && <ExpenseModal initial={editing} onClose={closeModal} onSave={handleSaveExpense}/>}
    {modal === 'payment' && <PaymentModal onClose={() => setModal('')} onSave={handleAddPayment}/>}
    {toast && <Toast message={toast}/>}
  </div>
}
