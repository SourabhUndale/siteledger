import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'

// needs a running MongoDB; uses (and drops) its own database
process.env.MONGO_URI = process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27017/siteledger_test'
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret'
process.env.UPLOAD_DIR = `${tmpdir()}/siteledger-test`
process.env.NODE_ENV = 'test'
const { app } = await import('../src/app.js')
const { User } = await import('../src/models/index.js')
const { default: mongoose } = await import('mongoose')
const { default: bcrypt } = await import('bcryptjs')

let server: ReturnType<typeof app.listen>, base = '', pid = ''
const token: Record<string, string> = {}
const call = async (method: string, path: string, who?: string, body?: unknown, cookie?: string) => {
  const form = body instanceof FormData
  const res = await fetch(base + path, { method, headers: { ...(who ? { Authorization: `Bearer ${token[who]}` } : {}), ...(body && !form ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) }, body: form ? body : body ? JSON.stringify(body) : undefined })
  const json = res.headers.get('content-type')?.includes('json') ? await res.json() as any : null
  return { status: res.status, body: json, cookie: res.headers.get('set-cookie')?.split(';')[0] ?? '' }
}
const expense = { date: '2026-12-12', category: 'Materials', description: 'Sand', amount: 500.5, paidAmount: 0, method: 'Unpaid' }

before(async () => {
  await mongoose.connect(process.env.MONGO_URI!); await mongoose.connection.dropDatabase(); await User.init()
  server = app.listen(0); base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/v1`
  const passwordHash = await bcrypt.hash('password-123', 10)
  for (const role of ['admin', 'manager', 'client', 'outsider']) await User.create({ name: role, email: `${role}@t.in`, role: role === 'outsider' ? 'client' : role, passwordHash })
  for (const role of ['admin', 'manager', 'client', 'outsider']) token[role] = (await call('POST', '/auth/login', undefined, { email: `${role}@t.in`, password: 'password-123' })).body.accessToken
  pid = (await call('POST', '/projects', 'admin', { name: 'P', contractValue: 1000, startDate: '2026-11-20' })).body.id
  const users = (await call('GET', '/users', 'admin')).body
  await call('PUT', `/projects/${pid}/members`, 'admin', { userIds: users.filter((u: any) => u.name !== 'outsider').map((u: any) => u.id) })
})
after(async () => { server.close(); await mongoose.disconnect() })

test('authentication and project isolation', async () => {
  assert.equal((await call('GET', '/projects')).status, 401)
  assert.equal((await call('POST', '/auth/login', undefined, { email: 'admin@t.in', password: 'nope' })).status, 401)
  assert.equal((await call('GET', `/projects/${pid}`, 'outsider')).status, 404)
})

test('role rules', async () => {
  const p = `/projects/${pid}`
  assert.equal((await call('POST', `${p}/expenses`, 'client', expense)).status, 403)
  assert.equal((await call('POST', `${p}/payments`, 'manager', { date: '2026-12-01', amount: 10, method: 'UPI' })).status, 403)
  assert.equal((await call('GET', `${p}/backup`, 'manager')).status, 403)
  const byAdmin = (await call('POST', `${p}/expenses`, 'admin', { ...expense, notes: 'secret' })).body
  assert.equal((await call('PATCH', `${p}/expenses/${byAdmin.id}`, 'manager', { description: 'x', version: 0 })).status, 403)
  assert.equal((await call('DELETE', `${p}/expenses/${byAdmin.id}`, 'manager')).status, 403)
  assert.equal((await call('GET', `${p}/expenses`, 'client')).body.items[0].notes, undefined)
})

test('validation, version conflict, bills and totals', async () => {
  const p = `/projects/${pid}`
  assert.equal((await call('POST', `${p}/expenses`, 'manager', { ...expense, paidAmount: 900 })).status, 400)
  const e = (await call('POST', `${p}/expenses`, 'manager', expense)).body
  const updated = await call('PATCH', `${p}/expenses/${e.id}`, 'manager', { paidAmount: 500.5, version: e.version })
  assert.equal(updated.body.status, 'Paid')
  assert.equal((await call('PATCH', `${p}/expenses/${e.id}`, 'manager', { notes: 'stale', version: e.version })).status, 409)
  const file = (text: string) => { const f = new FormData(); f.append('bill', new Blob([text]), 'b.pdf'); return f }
  assert.equal((await call('PUT', `${p}/expenses/${e.id}/bill`, 'manager', file('<script>'))).status, 400)
  assert.equal((await call('PUT', `${p}/expenses/${e.id}/bill`, 'manager', file('%PDF-1.4 test'))).body.billType, 'application/pdf')
  assert.equal((await call('GET', `${p}/expenses/${e.id}/bill`, 'client')).status, 200)
  assert.equal((await call('GET', `${p}/expenses/${e.id}/bill`, 'outsider')).status, 404)
  assert.equal((await call('GET', `${p}/summary`, 'client')).body.spent, 500.5)
  await call('PATCH', p, 'admin', { name: 'Renamed' })
  assert.equal((await call('GET', p, 'admin')).body.contractValue, 1000)
  const backup = (await call('GET', `${p}/backup`, 'admin')).body
  assert.equal((await call('POST', `${p}/restore`, 'admin', backup)).status, 204)
  assert.equal((await call('GET', `${p}/summary`, 'admin')).body.spent, 500.5)
})

test('refresh tokens are single use', async () => {
  const login = await call('POST', '/auth/login', undefined, { email: 'admin@t.in', password: 'password-123' })
  const next = await call('POST', '/auth/refresh', undefined, undefined, login.cookie)
  assert.equal(next.status, 200)
  assert.equal((await call('POST', '/auth/refresh', undefined, undefined, login.cookie)).status, 401)
  assert.equal((await call('POST', '/auth/refresh', undefined, undefined, next.cookie)).status, 401)
})
