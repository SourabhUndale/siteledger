import { api } from './api'

const at = id => `/projects/${id}`
const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]))
const EXPENSE = ['date', 'category', 'description', 'vendor', 'amount', 'paidAmount', 'method', 'notes']

export async function loadSite() {
  const [project] = await api('/projects')
  if (!project) throw new Error('No project is assigned to your account yet.')
  const allExpenses = async () => {
    const items = []
    for (let page = 1; ; page++) {
      const res = await api(`${at(project.id)}/expenses?limit=200&page=${page}`)
      items.push(...res.items)
      if (items.length >= res.total || !res.items.length) return items
    }
  }
  const [expenses, payments] = await Promise.all([allExpenses(), api(`${at(project.id)}/payments`)])
  return { project, expenses, payments }
}
export async function saveExpense(pid, item, existing) {
  const body = { ...pick(item, EXPENSE), paidAmount: Number(item.paidAmount || 0) }
  return existing
    ? api(`${at(pid)}/expenses/${existing.id}`, { method: 'PATCH', body: { ...body, version: existing.version } })
    : api(`${at(pid)}/expenses`, { method: 'POST', body })
}
export function uploadBill(pid, expenseId, file) {
  const body = new FormData()
  body.append('bill', file)
  return api(`${at(pid)}/expenses/${expenseId}/bill`, { method: 'PUT', body })
}
export const removeExpense = (pid, id) => api(`${at(pid)}/expenses/${id}`, { method: 'DELETE' })
export const addPayment = (pid, item) => api(`${at(pid)}/payments`, { method: 'POST', body: item })
export const updateProject = (pid, patch) => api(at(pid), { method: 'PATCH', body: pick(patch, ['name', 'client', 'location', 'contractValue', 'startDate', 'status']) })
export const saveProgress = (pid, completedStages) => api(`${at(pid)}/progress`, { method: 'PUT', body: { completedStages } })
export const getBackup = pid => api(`${at(pid)}/backup`)
export const restoreBackup = (pid, data) => api(`${at(pid)}/restore`, { method: 'POST', body: data })
