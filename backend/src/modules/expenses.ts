import { Router, type Request } from 'express'
import multer from 'multer'
import { allow } from '../middleware/auth.js'
import { Expense } from '../models/index.js'
import type { Role } from '../permissions.js'
import * as s from '../schemas.js'
import { audit } from '../utils/audit.js'
import { ApiError, forbidden, notFound } from '../utils/errors.js'
import { billPath, MAX_BILL, removeBill, saveBill } from '../utils/files.js'
import { toPaise } from '../utils/money.js'
import { expenseOut } from '../utils/serialize.js'

export const expensesRouter = Router({ mergeParams: true })
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BILL, files: 1 } })
const role = (req: Request) => req.user.role as Role

// always scoped to the project, so an id from another project cannot be reached
async function find(req: Request) {
  const doc = await Expense.findOne({ _id: s.objectId.parse(req.params.expenseId), projectId: req.project._id, deletedAt: null })
  if (!doc) throw notFound('Expense')
  return doc
}
async function findEditable(req: Request) {
  const doc = await find(req)
  if (req.user.role === 'manager' && String(doc.createdBy) !== req.user.id) throw forbidden()
  return doc
}
const checkPaid = (amount: number, paid: number) => {
  if (paid > amount) throw new ApiError(400, 'VALIDATION', 'Amount paid cannot be more than the bill amount')
}

expensesRouter.get('/', async (req, res) => {
  const { q, category, page, limit } = s.expenseQuery.parse(req.query)
  const filter: Record<string, unknown> = { projectId: req.project._id, deletedAt: null }
  if (category) filter.category = category
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    filter.$or = [{ description: rx }, { vendor: rx }, { category: rx }]
  }
  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ date: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    Expense.countDocuments(filter)
  ])
  res.json({ items: items.map(e => expenseOut(e, role(req))), total, page, limit })
})

expensesRouter.post('/', allow('expense:create'), async (req, res) => {
  const body = s.expenseCreate.parse(req.body)
  checkPaid(body.amount, body.paidAmount)
  const doc = await Expense.create({ ...body, amount: toPaise(body.amount), paidAmount: toPaise(body.paidAmount), projectId: req.project._id, createdBy: req.user._id })
  await audit(req, 'expense.create', doc._id, body)
  res.status(201).json(expenseOut(doc, role(req)))
})

expensesRouter.patch('/:expenseId', allow('expense:update'), async (req, res) => {
  const { version, amount, paidAmount, ...rest } = s.expenseUpdate.parse(req.body)
  const doc = await findEditable(req)
  if (doc.__v !== version) throw new ApiError(409, 'CONFLICT', 'This record was changed by someone else. Reload and try again.')
  doc.set(rest)
  if (amount !== undefined) doc.amount = toPaise(amount)
  if (paidAmount !== undefined) doc.paidAmount = toPaise(paidAmount)
  checkPaid(doc.amount!, doc.paidAmount!)
  doc.increment()
  await doc.save()
  await audit(req, 'expense.update', doc._id, req.body)
  res.json(expenseOut((await Expense.findById(doc._id))!, role(req)))
})

expensesRouter.delete('/:expenseId', allow('expense:delete'), async (req, res) => {
  const doc = await find(req)
  doc.deletedAt = new Date() // soft delete: financial history is kept
  await doc.save()
  await audit(req, 'expense.delete', doc._id)
  res.status(204).end()
})

expensesRouter.get('/:expenseId/bill', async (req, res) => {
  const { bill } = await find(req)
  if (!bill) throw notFound('Bill')
  res.set({ 'Content-Type': bill.mime!, 'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(bill.name!)}`, 'Cache-Control': 'private, no-store' })
  res.sendFile(billPath(bill.file!), { dotfiles: 'allow', cacheControl: false })
})

// permission is checked before the file is read into memory
expensesRouter.put('/:expenseId/bill', allow('expense:update'), upload.single('bill'), async (req, res) => {
  const doc = await findEditable(req)
  if (!req.file) throw new ApiError(400, 'UPLOAD', 'No file received')
  const old = doc.bill?.file
  doc.bill = await saveBill(req.file.buffer, Buffer.from(req.file.originalname, 'latin1').toString('utf8'))
  await doc.save()
  if (old) await removeBill(old)
  await audit(req, 'bill.upload', doc._id, { name: doc.bill!.name })
  res.json(expenseOut(doc, role(req)))
})
