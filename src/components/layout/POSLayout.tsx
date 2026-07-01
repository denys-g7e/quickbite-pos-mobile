import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { LogOut, ClipboardList } from 'lucide-react'

export function POSLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="h-screen bg-bg-primary flex flex-col">
      <header className="bg-bg-secondary border-b border-border-subtle px-4 py-2 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-body-sm font-bold text-accent">QuickBite</span>
          {user && <span className="text-caption text-text-muted">{user.name}</span>}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/employee/orders')} className="p-2 rounded-lg hover:bg-white/10 text-text-muted"><ClipboardList size={18} /></button>
          <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-white/10 text-text-muted"><LogOut size={18} /></button>
        </div>
      </header>
      <div className="flex-1 flex flex-col overflow-hidden">{children}</div>
    </div>
  )
}
