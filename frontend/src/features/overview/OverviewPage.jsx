import { ArrowDownRight, ArrowUpRight, Building2, Wallet } from 'lucide-react'
import StatCard from '../../components/ui/StatCard'
import ExpenseTable from '../expenses/ExpenseTable'
import FinancialChart from './FinancialChart'
import FundPanel from './FundPanel'
import ProjectDetails from './ProjectDetails'
import QuickEntry from './QuickEntry'
import { money } from '../../utils/format'

export default function OverviewPage({ data, totals, onNavigate, onAddExpense }) {
  const recent = [...data.expenses].sort((a,b) => b.date.localeCompare(a.date)).slice(0,5)
  return <>
    <div className="stats-grid">
      <StatCard label="Total project value" value={money(data.project.contractValue)} icon={Building2} tone="green" detail="Agreed contract amount"/>
      <StatCard label="Payments received" value={money(totals.received)} icon={ArrowDownRight} tone="blue" detail="Client payments recorded"/>
      <StatCard label="Amount utilised" value={money(totals.spent)} icon={ArrowUpRight} tone="amber" detail="Expenses paid so far"/>
      <StatCard label="Available funds" value={money(totals.available)} icon={Wallet} tone="green" detail="Received less paid expenses"/>
    </div>
    <div className="overview-grid">
      <FinancialChart totals={totals}/>
        <FundPanel totals={totals}/>
    </div>
    <section className="panel transactions-panel">
      <div className="panel-heading"><div><h2>Recent expenses</h2><p>Latest billing activity for this project</p></div><button className="text-action" onClick={() => onNavigate('expenses')}>View all <ArrowUpRight size={15}/></button></div>
      <ExpenseTable expenses={recent} compact/>
    </section>
    <div className="bottom-grid">
      <ProjectDetails project={data.project} pending={totals.pending} onEdit={() => onNavigate('settings')}/>
      <QuickEntry onAddExpense={onAddExpense} onViewPayments={() => onNavigate('payments')}/>
    </div>
  </>
}
