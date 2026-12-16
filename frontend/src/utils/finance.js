export function getTotals(data) {
  const received = data.payments.reduce((s, p) => s + Number(p.amount || 0), 0)
  const spent = data.expenses.reduce((s, e) => s + Number(e.paidAmount || 0), 0)
  const billed = data.expenses.reduce((s, e) => s + Number(e.amount || 0), 0)
  return { received, spent, available: received - spent, billed, pending: data.project.contractValue - received }
}
