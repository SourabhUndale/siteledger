const BASE = '/api/v1'
let accessToken = ''
let refreshing = null
let onExpired = () => {}
export const setOnExpired = fn => { onExpired = fn }

async function parse(res) {
  if (res.ok) return res.status === 204 ? null : res.json()
  const body = await res.json().catch(() => null)
  throw Object.assign(new Error(body?.error?.message || 'Cannot reach the server'), { status: res.status })
}
const send = (path, { body, ...options } = {}) => {
  const json = body && !(body instanceof FormData)
  return fetch(BASE + path, { ...options, body: json ? JSON.stringify(body) : body, headers: { ...(json && { 'Content-Type': 'application/json' }), ...(accessToken && { Authorization: `Bearer ${accessToken}` }) } })
}
// Refresh tokens work once, so only one refresh may run at a time (also across tabs).
export function refresh() {
  const run = async () => {
    const session = await parse(await send('/auth/refresh', { method: 'POST' }))
    accessToken = session.accessToken
    return session.user
  }
  refreshing ||= (navigator.locks ? navigator.locks.request('sl-refresh', run) : run()).finally(() => { refreshing = null })
  return refreshing
}
async function raw(path, options) {
  let res = await send(path, options)
  if (res.status === 401 && !path.startsWith('/auth/login')) {
    try { await refresh() } catch (error) { if (error.status === 401) onExpired(); throw error }
    res = await send(path, options)
  }
  return res
}
export const api = async (path, options) => parse(await raw(path, options))
export const apiBlob = async path => { const res = await raw(path); if (!res.ok) await parse(res); return res.blob() }
export async function login(credentials) {
  const session = await api('/auth/login', { method: 'POST', body: credentials })
  accessToken = session.accessToken
  return session.user
}
export async function logout() {
  await send('/auth/logout', { method: 'POST' })
  accessToken = ''
}
