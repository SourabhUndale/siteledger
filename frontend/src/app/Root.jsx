import { useEffect, useState } from 'react'
import LoginPage from '../features/auth/LoginPage'
import { login, logout, refresh, setOnExpired } from '../services/api'
import App from './App'

export default function Root() {
  const [user, setUser] = useState(undefined) // undefined = still checking
  useEffect(() => {
    setOnExpired(() => setUser(null))
    refresh().then(setUser, () => setUser(null))
  }, [])
  if (user === undefined) return null
  if (!user) return <LoginPage onLogin={async form => setUser(await login(form))}/>
  return <App key={user.id} user={user} onLogout={() => logout().finally(() => setUser(null))}/>
}
