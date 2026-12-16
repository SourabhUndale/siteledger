import express, { Router } from 'express'
import { allow, projectAccess } from '../middleware/auth.js'
import { Audit, Expense, Payment, Project, User } from '../models/index.js'
import * as s from '../schemas.js'
import { audit } from '../utils/audit.js'
import { ApiError } from '../utils/errors.js'
import { billDataUrl, removeBill, saveBill } from '../utils/files.js'
import { toPaise, toRupees } from '../utils/money.js'
import { expenseOut, paymentOut, projectOut } from '../utils/serialize.js'
import { expensesRouter } from './expenses.js'
import { paymentsRouter } from './payments.js'

export const projectsRouter = Router()
projectsRouter.get('/', async (req, res) => {
  const list = await Project.find(req.user.role === 'admin' ? {} : { members: req.user._id }).sort({ createdAt: 1 })
  res.json(list.map(projectOut))
})
projectsRouter.post('/', allow('project:create'), async (req, res) => {
  const body = s.projectCreate.parse(req.body)
  const project = await Project.create({ ...body, contractValue: toPaise(body.contractValue), members: [req.user._id] })
  res.status(201).json(projectOut(project))
})

const one = Router({ mergeParams: true })
projectsRouter.use('/:projectId', projectAccess, one)

one.get('/', (req, res) => { res.json(projectOut(req.project)) })
one.patch('/', allow('project:update'), async (req, res) => {
  const body = s.projectUpdate.parse(req.body)
  req.project.set({ ...body, ...(body.contractValue === undefined ? {} : { contractValue: toPaise(body.contractValue) }) })
  await req.project.save()
  await audit(req, 'project.update', req.project._id, body)
  res.json(projectOut(req.project))
})
one.put('/progress', allow('progress:update'), async (req, res) => {
  req.project.completedStages = [...new Set(s.progress.parse(req.body).completedStages)]
  await req.project.save()
  await audit(req, 'project.progress', req.project._id, req.body)
  res.json(projectOut(req.project))
})
one.put('/members', allow('user:manage'), async (req, res) => {
  const ids = [...new Set(s.members.parse(req.body).userIds)]
  if (await User.countDocuments({ _id: { $in: ids } }) !== ids.length) throw new ApiError(400, 'VALIDATION', 'Unknown user id')
  req.project.set('members', ids)
  await req.project.save()
  await audit(req, 'project.members', req.project._id, { userIds: ids })
  res.status(204).end()
})

one.get('/summary', async (req, res) => {
  const match = { $match: { projectId: req.project._id, deletedAt: null } }
  const [[e], [p]] = await Promise.all([
    Expense.aggregate([match, { $group: { _id: null, billed: { $sum: '$amount' }, spent: { $sum: '$paidAmount' } } }]),
    Payment.aggregate([match, { $group: { _id: null, received: { $sum: '$amount' } } }])
  ])
  const received = p?.received ?? 0, spent = e?.spent ?? 0
  res.json({
    contractValue: toRupees(req.project.contractValue), received: toRupees(received), billed: toRupees(e?.billed ?? 0),
    spent: toRupees(spent), available: toRupees(received - spent), pending: toRupees(req.project.contractValue - received)
  })
})

one.get('/audit', allow('audit:read'), async (req, res) => {
  res.json(await Audit.find({ projectId: req.project._id }).sort({ createdAt: -1 }).limit(200))
})

one.get('/backup', allow('backup:manage'), async (req, res) => {
  const filter = { projectId: req.project._id, deletedAt: null }
  const [expenses, payments] = await Promise.all([Expense.find(filter), Payment.find(filter)])
  res.json({
    project: projectOut(req.project),
    expenses: await Promise.all(expenses.map(async e => ({ ...expenseOut(e, 'admin'), billData: e.bill ? await billDataUrl(e.bill) : '' }))),
    payments: payments.map(paymentOut)
  })
})

// Also accepts Phase 1 browser backups. Everything new is written before anything old is retired.
one.post('/restore', allow('backup:manage'), express.json({ limit: '30mb' }), async (req, res) => {
  const data = s.restore.parse(req.body)
  const projectId = req.project._id, createdBy = req.user._id, files: string[] = [], rows = []
  const oldExpenses = await Expense.find({ projectId, deletedAt: null }).distinct('_id')
  const oldPayments = await Payment.find({ projectId, deletedAt: null }).distinct('_id')
  try {
    for (const { billData, billName, ...e } of data.expenses) {
      const bill = billData ? await saveBill(Buffer.from(billData.slice(billData.indexOf(',') + 1), 'base64'), billName || 'bill') : null
      if (bill) files.push(bill.file)
      rows.push({ ...e, amount: toPaise(e.amount), paidAmount: toPaise(Math.min(e.paidAmount, e.amount)), bill, projectId, createdBy })
    }
    await Expense.insertMany(rows)
    await Payment.insertMany(data.payments.map(p => ({ ...p, amount: toPaise(p.amount), projectId, createdBy })))
  } catch (error) {
    await Expense.deleteMany({ projectId, deletedAt: null, _id: { $nin: oldExpenses } })
    await Promise.all(files.map(removeBill))
    throw error
  }
  await Expense.updateMany({ _id: { $in: oldExpenses } }, { deletedAt: new Date() })
  await Payment.updateMany({ _id: { $in: oldPayments } }, { deletedAt: new Date() })
  req.project.set({ ...data.project, contractValue: toPaise(data.project.contractValue) })
  await req.project.save()
  await audit(req, 'project.restore', projectId, { expenses: rows.length, payments: data.payments.length })
  res.status(204).end()
})

one.use('/expenses', expensesRouter)
one.use('/payments', paymentsRouter)
