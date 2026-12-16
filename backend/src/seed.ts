import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { env } from './env.js'
import { Expense, Payment, Project, User } from './models/index.js'
import { toPaise } from './utils/money.js'

const password = process.env.SEED_PASSWORD ?? ''
if (password.length < 10) throw new Error('Set SEED_PASSWORD (min 10 characters) in .env')
await mongoose.connect(env.MONGO_URI)
if (await User.exists({})) console.log('Database already has users; nothing changed.')
else {
  const passwordHash = await bcrypt.hash(password, 12)
  const users = await User.insertMany((['admin', 'manager', 'client'] as const).map(role => ({ name: `Project ${role[0].toUpperCase()}${role.slice(1)}`, email: `${role}@siteledger.local`, role, passwordHash })))
  const project = await Project.create({ name: 'Manumai Residence', client: 'Megha Madhav Sawant', location: 'Pune, Maharashtra', contractValue: toPaise(1500000), startDate: '2026-11-20', status: 'Ongoing', members: users.map(u => u._id) })
  const base = { projectId: project._id, createdBy: users[0]._id }
  await Payment.insertMany([
    ['2026-12-01', 600000, 'Bank transfer', 'ADV-001', 'Initial advance'], ['2026-12-08', 400000, 'UPI', 'UPI-008', 'Stage payment']
  ].map(([date, amount, method, reference, note]) => ({ ...base, date, amount: toPaise(amount as number), method, reference, note })))
  await Expense.insertMany([
    ['2026-12-11', 'Materials', 'Cement purchase', 'ABC Building Suppliers', 12500, 12500, 'UPI', ''],
    ['2026-12-10', 'Electrical', 'Electrical work', 'Ramesh Electricals', 18000, 18000, 'Cash', ''],
    ['2026-12-09', 'Materials', 'Tiles purchase', 'City Tiles', 32000, 20000, 'Bank transfer', 'Balance pending with supplier'],
    ['2026-12-07', 'Plumbing', 'Plumbing materials', 'Local supplier', 15000, 0, 'Unpaid', '']
  ].map(([date, category, description, vendor, amount, paid, method, notes]) => ({ ...base, date, category, description, vendor, amount: toPaise(amount as number), paidAmount: toPaise(paid as number), method, notes })))
  console.log('Seeded admin@, manager@, client@siteledger.local with SEED_PASSWORD')
}
await mongoose.disconnect()
