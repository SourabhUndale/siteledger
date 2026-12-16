import { useState } from 'react'
import Field from '../../components/ui/Field'

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    try { await onLogin(form) }
    catch (err) { setError(err.message); setBusy(false) }
  }
  return <div className="modal-backdrop">
    <div className="modal login-card">
      <div className="modal-heading"><h2>Sign in to siteledger</h2></div>
      <form onSubmit={submit}>
        <Field label="Email"><input type="email" required autoComplete="username" value={form.email} onChange={e => set('email', e.target.value)}/></Field>
        <Field label="Password"><input type="password" required autoComplete="current-password" value={form.password} onChange={e => set('password', e.target.value)}/></Field>
        {error && <p className="error-text">{error}</p>}
        <div className="modal-actions"><button className="btn btn-primary" disabled={busy}>Sign in</button></div>
      </form>
    </div>
  </div>
}
