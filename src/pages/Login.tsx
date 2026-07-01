import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { api } from '../lib/db'
import { Store, Mail, Lock } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [email, setEmail] = useState('admin@quickbite.com')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError('')
    setLoading(true)
    try {
      const user = await api.auth.login({ email, password })
      login(user)
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/pos')
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-accent/20 flex items-center justify-center mx-auto">
            <Store size={32} className="text-accent" />
          </div>
          <h1 className="text-h1 font-bold text-text-primary">QuickBite POS</h1>
          <p className="text-body-sm text-text-muted">Inicia sesión para continuar</p>
        </div>

        <div className="bg-bg-secondary rounded-2xl border border-border-subtle p-5 space-y-4">
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="email" placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-bg-tertiary border border-border-light rounded-xl pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent" />
          </div>
          <div className="relative">
            <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full bg-bg-tertiary border border-border-light rounded-xl pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent" />
          </div>

          {error && <div className="p-3 rounded-xl bg-status-error/10 border border-status-error/20 text-body-sm text-status-error text-center">{error}</div>}

          <button onClick={handleLogin} disabled={loading}
            className="w-full bg-accent text-white rounded-xl py-3 text-body-sm font-medium hover:bg-accent-hover disabled:opacity-50 transition-all flex items-center justify-center gap-2">
            {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </div>

        <p className="text-center text-caption text-text-muted">
          Default: admin@quickbite.com / admin123
        </p>
      </div>
    </div>
  )
}
