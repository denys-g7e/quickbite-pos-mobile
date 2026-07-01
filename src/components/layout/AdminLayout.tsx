import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { LayoutDashboard, Package, Tags, Users, ShoppingCart, BarChart3, Settings, LogOut, Menu, X, DollarSign } from 'lucide-react'

const navItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/products', label: 'Productos', icon: Package },
  { path: '/admin/categories', label: 'Categorías', icon: Tags },
  { path: '/admin/users', label: 'Usuarios', icon: Users },
  { path: '/admin/orders', label: 'Órdenes', icon: ShoppingCart },
  { path: '/admin/statistics', label: 'Estadísticas', icon: BarChart3 },
  { path: '/admin/shifts', label: 'Turnos', icon: DollarSign },
  { path: '/admin/settings', label: 'Ajustes', icon: Settings },
]

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <header className="bg-bg-secondary border-b border-border-subtle px-4 py-3 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-1.5 rounded-lg hover:bg-white/10 text-text-secondary">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="text-title font-bold text-accent">QuickBite</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-caption text-text-muted">{user?.name}</span>
          <button onClick={handleLogout} className="p-1.5 rounded-lg hover:bg-white/10 text-text-muted"><LogOut size={16} /></button>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-10 flex" onClick={() => setMenuOpen(false)}>
          <div className="w-64 bg-bg-secondary border-r border-border-subtle p-3 space-y-1" onClick={(e) => e.stopPropagation()}>
            {navItems.map((item) => (
              <button key={item.path} onClick={() => { navigate(item.path); setMenuOpen(false) }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-sm transition-all ${
                  location.pathname === item.path ? 'bg-accent-muted text-accent font-medium' : 'text-text-secondary hover:bg-white/5'
                }`}>
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex-1" />
        </div>
      )}

      <main className="flex-1 p-4 overflow-y-auto">{children}</main>
    </div>
  )
}
