import mongoose, { Schema, type InferSchemaType } from 'mongoose'
import { ROLES } from '../permissions.js'
const id = Schema.Types.ObjectId
const opts = { timestamps: true }

const user = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ROLES, required: true },
  active: { type: Boolean, default: true },
  tokenVersion: { type: Number, default: 0 }
}, opts)

const session = new Schema({
  userId: { type: id, ref: 'User', index: true, required: true },
  family: { type: String, index: true, required: true },
  tokenHash: { type: String, unique: true, required: true },
  usedAt: { type: Date, default: null },
  expiresAt: { type: Date, required: true, expires: 0 } // TTL index
})

const project = new Schema({
  name: { type: String, required: true }, client: String, location: String,
  contractValue: { type: Number, required: true }, // paise
  startDate: String, status: String,
  completedStages: { type: [String], default: [] },
  members: [{ type: id, ref: 'User', index: true }]
}, opts)

const expense = new Schema({
  projectId: { type: id, ref: 'Project', required: true },
  date: String, category: String, description: String, vendor: String,
  amount: Number, paidAmount: Number, // paise
  method: String, notes: String,
  bill: { type: new Schema({ name: String, mime: String, file: String }, { _id: false }), default: null },
  createdBy: { type: id, ref: 'User' },
  deletedAt: { type: Date, default: null }
}, { ...opts, optimisticConcurrency: true })
expense.index({ projectId: 1, deletedAt: 1, date: -1 })

const payment = new Schema({
  projectId: { type: id, ref: 'Project', required: true },
  date: String, amount: Number, method: String, reference: String, note: String,
  createdBy: { type: id, ref: 'User' },
  deletedAt: { type: Date, default: null }
}, opts)
payment.index({ projectId: 1, deletedAt: 1, date: -1 })

const audit = new Schema({
  projectId: { type: id, index: true }, actorId: id,
  action: String, entityId: id, details: Schema.Types.Mixed
}, opts)

export const User = mongoose.model('User', user)
export const Session = mongoose.model('Session', session)
export const Project = mongoose.model('Project', project)
export const Expense = mongoose.model('Expense', expense)
export const Payment = mongoose.model('Payment', payment)
export const Audit = mongoose.model('Audit', audit)
export type UserDoc = mongoose.HydratedDocument<InferSchemaType<typeof user>>
export type ProjectDoc = mongoose.HydratedDocument<InferSchemaType<typeof project>>
export type ExpenseDoc = mongoose.HydratedDocument<InferSchemaType<typeof expense>>
