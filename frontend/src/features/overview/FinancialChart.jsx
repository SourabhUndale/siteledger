import { CalendarDays, ChevronDown } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { money } from '../../utils/format'

export default function FinancialChart({ totals }) {
  const chartData = [
    { month: 'Jul', income: 0, expense: 0 }, { month: 'Aug', income: 0, expense: 0 },
    { month: 'Sep', income: 0, expense: 0 }, { month: 'Oct', income: 0, expense: 0 },
    { month: 'Nov', income: 0, expense: 0 }, { month: 'Dec', income: totals.received, expense: totals.spent }
  ]
  return <section className="panel chart-panel">
    <div className="panel-heading"><div><h2>Financial activity</h2><p>Payments received vs. expenses paid</p></div><button className="select-like"><CalendarDays size={14}/> This project <ChevronDown size={14}/></button></div>
    <div className="chart-legend"><span><i className="legend-dot income"/> Payments received</span><span><i className="legend-dot expense"/> Expenses paid</span></div>
    <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
      <defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2d8067" stopOpacity={.2}/><stop offset="100%" stopColor="#2d8067" stopOpacity={0}/></linearGradient><linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#d6a45b" stopOpacity={.18}/><stop offset="100%" stopColor="#d6a45b" stopOpacity={0}/></linearGradient></defs>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0ed"/>
      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b9690', fontSize: 12 }}/>
      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b9690', fontSize: 11 }} tickFormatter={v => v === 0 ? '₹0' : `₹${v/100000}L`}/>
      <Tooltip formatter={v => money(v)} contentStyle={{ border: '1px solid #e7ece8', borderRadius: 12, fontSize: 12 }}/>
      <Area type="monotone" dataKey="income" stroke="#28775f" strokeWidth={2.5} fill="url(#incomeFill)" name="Received"/>
      <Area type="monotone" dataKey="expense" stroke="#d2a052" strokeWidth={2.5} fill="url(#expenseFill)" name="Expenses"/>
    </AreaChart></ResponsiveContainer></div>
  </section>
}
