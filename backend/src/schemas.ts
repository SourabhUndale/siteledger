import { z } from 'zod'
import { ROLES } from './permissions.js'

export const CATEGORIES = ['Materials', 'Civil work', 'Labour', 'Electrical', 'Plumbing', 'Fabrication', 'Transportation', 'Other'] as const
export const METHODS = ['UPI', 'Cash', 'Bank transfer', 'Cheque', 'Other'] as const
export const STAGES = ['Planning & preparation', 'Civil work', 'Plumbing & electrical', 'Ceiling & fabrication', 'Putty & painting', 'Final finishing & handover'] as const

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id')
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), 'Invalid date')
const money = z.number().min(0).max(1e10)
const text = (max: number) => z.string().trim().max(max)
const email = z.string().trim().toLowerCase().email()
const password = z.string().min(10).max(72)

export const login = z.object({ email, password: z.string().min(1).max(72) })
export const changePassword = z.object({ currentPassword: z.string().max(72), newPassword: password })
export const userCreate = z.object({ name: text(80).min(1), email, password, role: z.enum(ROLES) })
export const userUpdate = z.object({ name: text(80).min(1), role: z.enum(ROLES), active: z.boolean(), password }).partial().strict()

export const projectCreate = z.object({
  name: text(120).min(1), client: text(120).default(''), location: text(160).default(''),
  contractValue: money, startDate: date, status: z.enum(['Ongoing', 'On hold', 'Completed']).default('Ongoing')
})
// written out so that defaults never overwrite stored values on a partial update
export const projectUpdate = z.object({
  name: text(120).min(1), client: text(120), location: text(160),
  contractValue: money, startDate: date, status: z.enum(['Ongoing', 'On hold', 'Completed'])
}).partial().strict()
export const progress = z.object({ completedStages: z.array(z.enum(STAGES)).max(STAGES.length) })
export const members = z.object({ userIds: z.array(objectId).max(100) })

const expenseShape = {
  date, category: z.enum(CATEGORIES), description: text(200).min(1), vendor: text(160),
  amount: money.positive(), paidAmount: money, method: z.enum([...METHODS, 'Unpaid']), notes: text(1000)
}
export const expenseCreate = z.object({ ...expenseShape, vendor: expenseShape.vendor.default(''), notes: expenseShape.notes.default('') })
export const expenseUpdate = z.object(expenseShape).partial().extend({ version: z.number().int().min(0) })
export const expenseQuery = z.object({
  q: text(80).optional(), category: z.enum(CATEGORIES).optional(),
  page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(200).default(50)
})

export const paymentCreate = z.object({ date, amount: money.positive(), method: z.enum(METHODS), reference: text(80).default(''), note: text(500).default('') })
export const paymentUpdate = z.object({ date, amount: money.positive(), method: z.enum(METHODS), reference: text(80), note: text(500) }).partial().strict()

export const restore = z.object({
  project: projectCreate.extend({ completedStages: z.array(z.enum(STAGES)).default([]) }),
  expenses: z.array(expenseCreate.extend({ billName: text(200).default(''), billData: z.string().default('') })).max(5000),
  payments: z.array(paymentCreate).max(5000)
})
