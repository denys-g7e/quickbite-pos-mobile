import React, { useState, useEffect } from 'react'
import { api } from '../../lib/db'
import { useAuthStore } from '../../store/authStore'
import { ClipboardList, ChevronRight, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function MyOrders() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [orders, setOrders] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    api.orders.getByUser(user.id)
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user])

  if (selected) {
    return (
      <div className="min-h-screen bg-bg-primary">
        <div className="sticky top-0 bg-bg-primary z-10 flex items-center gap-3 p-4 border-b border-border-subtle">
          <button onClick={() => setSelected(null)} className="p-1 text-text-muted hover:text-text-primary">
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-body font-bold text-text-primary">Orden #{selected.id || selected.number}</h2>
        </div>
        <div className="p-4 space-y-4">
          <div className="bg-bg-secondary rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-caption text-text-muted">Cliente</span>
              <span className="text-body-sm text-text-primary">{selected.customer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-caption text-text-muted">Servicio</span>
              <span className="text-body-sm text-text-primary">{selected.serviceType} {selected.tableNumber ? `/ Mesa ${selected.tableNumber}` : ''}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-caption text-text-muted">Pago</span>
              <span className="text-body-sm text-text-primary">{selected.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-caption text-text-muted">Estado</span>
              <span className={`text-body-sm font-medium ${selected.status === 'completed' ? 'text-status-success' : selected.status === 'cancelled' ? 'text-status-error' : 'text-status-warning'}`}>
                {selected.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-caption text-text-muted">Fecha</span>
              <span className="text-body-sm text-text-primary">{selected.createdAt ? new Date(selected.createdAt).toLocaleString() : ''}</span>
            </div>
          </div>

          <div className="bg-bg-secondary rounded-xl p-4">
            <h3 className="text-body-sm font-medium text-text-primary mb-3">Artículos</h3>
            <div className="space-y-2">
              {(selected.items || []).map((item: any, i: number) => (
                <div key={i} className="flex justify-between">
                  <span className="text-body-sm text-text-primary">{item.name} x{item.quantity}</span>
                  <span className="text-body-sm text-text-primary">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-3 mt-3 border-t border-border-subtle">
              <span className="text-body-sm font-bold text-text-primary">Total</span>
              <span className="text-body-sm font-bold text-accent">${selected.total?.toFixed(2)}</span>
            </div>
            {selected.discount > 0 && (
              <div className="flex justify-between pt-1">
                <span className="text-caption text-status-success">{selected.discountReason || 'Descuento'}</span>
                <span className="text-caption text-status-success">-${selected.discount.toFixed(2)}</span>
              </div>
            )}
          </div>

          {selected.change > 0 && (
            <div className="bg-bg-secondary rounded-xl p-4">
              <div className="flex justify-between">
                <span className="text-body-sm text-text-muted">Recibido</span>
                <span className="text-body-sm text-text-primary">${selected.amountReceived?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-body-sm text-text-muted">Cambio</span>
                <span className="text-body-sm text-text-primary">${selected.change?.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="flex items-center justify-between p-4 border-b border-border-subtle">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/pos')} className="p-1 text-text-muted hover:text-text-primary">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-body font-bold text-text-primary">Mis órdenes</h1>
        </div>
        <ClipboardList size={20} className="text-text-muted" />
      </div>

      <div className="p-4 space-y-3">
        {loading && (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && orders.length === 0 && (
          <p className="text-center text-body-sm text-text-muted py-12">No tienes órdenes registradas</p>
        )}

        {orders.map((order) => (
          <button key={order.id} onClick={() => setSelected(order)}
            className="w-full bg-bg-secondary rounded-xl border border-border-subtle p-4 text-left hover:border-accent/30 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm font-medium text-text-primary">Orden #{order.id || order.number}</p>
                <p className="text-caption text-text-muted mt-0.5">
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ''} — {order.serviceType}
                </p>
              </div>
              <div className="text-right">
                <p className="text-body-sm font-bold text-accent">${order.total?.toFixed(2)}</p>
                <span className={`text-caption font-medium ${order.status === 'completed' ? 'text-status-success' : order.status === 'cancelled' ? 'text-status-error' : 'text-status-warning'}`}>
                  {order.status}
                </span>
              </div>
              <ChevronRight size={16} className="text-text-muted ml-2" />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
