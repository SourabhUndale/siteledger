import type { ExpenseDoc, ProjectDoc, UserDoc } from '../models/index.js'
import { permissionsFor, type Role } from '../permissions.js'
import { statusFor, toRupees } from './money.js'

export const userOut = (u: UserDoc) => ({ id: u.id, name: u.name, email: u.email, role: u.role, active: u.active, permissions: permissionsFor(u.role as Role) })
export const projectOut = (p: ProjectDoc) => ({
  id: p.id, name: p.name, client: p.client, location: p.location, contractValue: toRupees(p.contractValue),
  startDate: p.startDate, status: p.status, completedStages: p.completedStages
})
export const expenseOut = (e: ExpenseDoc, role: Role) => ({
  id: e.id, date: e.date, category: e.category, description: e.description, vendor: e.vendor,
  amount: toRupees(e.amount!), paidAmount: toRupees(e.paidAmount!), method: e.method,
  status: statusFor(e.amount!, e.paidAmount!), billName: e.bill?.name ?? '', billType: e.bill?.mime ?? '', version: e.__v,
  // internal fields never reach a client account
  ...(role === 'client' ? {} : { notes: e.notes, createdBy: String(e.createdBy) })
})
export const paymentOut = (p: any) => ({ id: p.id, date: p.date, amount: toRupees(p.amount), method: p.method, reference: p.reference, note: p.note })
