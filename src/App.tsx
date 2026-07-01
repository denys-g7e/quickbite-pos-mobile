import React, { useState, useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { KeyRound, ShieldCheck } from 'lucide-react'
import { api } from './lib/db'
import Login from './pages/Login'
import POS from './pages/employee/POS'
import MyOrders from './pages/employee/MyOrders'
import Dashboard from './pages/admin/Dashboard'
import Products from './pages/admin/Products'
import Categories from './pages/admin/Categories'
import Users from './pages/admin/Users'
import Orders from './pages/admin/Orders'
import Statistics from './pages/admin/Statistics'
import Settings from './pages/admin/Settings'
import Shifts from './pages/admin/Shifts'

function ActivationScreen() {
  const [key, setKey] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [activated, setActivated] = useState<boolean | null>(null)

  useEffect(() => {
    setActivated(api.app.checkActivation())
  }, [])

  const handleActivate = async () => {
    setError('')
    setLoading(true)
    try {
      const ok = api.app.activate(key)
      if (ok) {
        setActivated(true)
      } else {
        setError('Clave incorrecta')
      }
    } catch {
      setError('Error al validar la clave')
    } finally {
      setLoading(false)
    }
  }

  if (activated === true) return null
  if (activated === null) return null

  return (
    <div className="fixed inset-0 bg-bg-primary flex items-center justify-center z-50">
      <div className="bg-bg-secondary rounded-2xl border border-border-subtle p-8 w-full max-w-sm mx-4 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4">
            <ShieldCheck size={32} className="text-accent" />
          </div>
          <h1 className="text-h2 font-bold text-text-primary">QuickBite POS</h1>
          <p className="text-body-sm text-text-muted mt-1">Ingresa la clave de activación</p>
        </div>
        <div className="space-y-4">
          <div className="relative">
            <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="password" placeholder="Clave de activación"
              className="w-full bg-bg-tertiary border border-border-light rounded-lg pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent"
              value={key} onChange={(e) => { setKey(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleActivate()} autoFocus />
          </div>
          {error && <div className="p-3 rounded-lg bg-status-error/10 border border-status-error/20 text-body-sm text-status-error text-center">{error}</div>}
          <button onClick={handleActivate} disabled={loading || !key.trim()}
            className="w-full bg-accent text-white rounded-lg py-3 text-body-sm font-medium disabled:opacity-50 transition-all">
            {loading ? 'Validando...' : 'Activar'}
          </button>
        </div>
      </div>
    </div>
  )
}

function ProtectedRoute({ children, role }: { children: React.ReactNode; role?: string }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/pos'} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <HashRouter>
      <ActivationScreen />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute role="admin"><Products /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute role="admin"><Categories /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="admin"><Users /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute role="admin"><Orders /></ProtectedRoute>} />
        <Route path="/admin/statistics" element={<ProtectedRoute role="admin"><Statistics /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute role="admin"><Settings /></ProtectedRoute>} />
        <Route path="/admin/shifts" element={<ProtectedRoute role="admin"><Shifts /></ProtectedRoute>} />
        <Route path="/pos" element={<ProtectedRoute role="employee"><POS /></ProtectedRoute>} />
        <Route path="/employee/orders" element={<ProtectedRoute role="employee"><MyOrders /></ProtectedRoute>} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </HashRouter>
  )
}
