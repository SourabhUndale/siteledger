import { Router, type Request } from 'express'
import { allow } from '../middleware/auth.js'
import { Payment } from '../models/index.js'
import * as s from '../schemas.js'
import { audit } from '../utils/audit.js'
import { notFound } from '../utils/errors.js'
import { toPaise } from '../utils/money.js'
import { paymentOut } from '../utils/serialize.js'

export const paymentsRouter = Router({ mergeParams: true })
const where = (req: Request) => ({ _id: s.objectId.parse(req.params.paymentId), projectId: req.project._id, deletedAt: null })

paymentsRouter.get('/', async (req, res) => {
  res.json((await Payment.find({ projectId: req.project._id, deletedAt: null }).sort({ date: -1, _id: -1 })).map(paymentOut))
})
paymentsRouter.post('/', allow('payment:write'), async (req, res) => {
  const body = s.paymentCreate.parse(req.body)
  const doc = await Payment.create({ ...body, amount: toPaise(body.amount), projectId: req.project._id, createdBy: req.user._id })
  await audit(req, 'payment.create', doc._id, body)
  res.status(201).json(paymentOut(doc))
})
paymentsRouter.patch('/:paymentId', allow('payment:write'), async (req, res) => {
  const body = s.paymentUpdate.parse(req.body)
  const doc = await Payment.findOneAndUpdate(where(req), { ...body, ...(body.amount === undefined ? {} : { amount: toPaise(body.amount) }) }, { new: true })
  if (!doc) throw notFound('Payment')
  await audit(req, 'payment.update', doc._id, body)
  res.json(paymentOut(doc))
})
paymentsRouter.delete('/:paymentId', allow('payment:write'), async (req, res) => {
  const doc = await Payment.findOneAndUpdate(where(req), { deletedAt: new Date() })
  if (!doc) throw notFound('Payment')
  await audit(req, 'payment.delete', doc._id)
  res.status(204).end()
})
