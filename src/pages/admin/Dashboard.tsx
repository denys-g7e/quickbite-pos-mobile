import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { api } from '../../lib/db'
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState({ total_sales: 0, total_orders: 0, avg_ticket: 0 })
  const [lowStock, setLowStock] = useState<any[]>([])

  useEffect(() => { loadData() }, [])

  const loadData = async () => {
    try {
      const [s, ls] = await Promise.all([
        api.orders.getStats('day'),
        api.products.getLowStock()
      ])
      setStats(s)
      setLowStock(ls)
    } catch {}
  }

  return (
    <AdminLayout>
      <div className="space-y-4">
        <h1 className="text-h2 font-bold text-text-primary">Dashboard</h1>
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                <DollarSign size={20} className="text-accent" />
              </div>
              <div>
                <p className="text-label text-text-muted">Ventas hoy</p>
                <p className="text-h3 font-bold text-text-primary">Bs. {stats.total_sales.toFixed(2)}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                <ShoppingCart size={20} className="text-blue-400" />
              </div>
              <div>
                <p className="text-label text-text-muted">Órdenes</p>
                <p className="text-h3 font-bold text-text-primary">{stats.total_orders}</p>
              </div>
            </div>
          </Card>
          <Card className="col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                <TrendingUp size={20} className="text-green-400" />
              </div>
              <div>
                <p className="text-label text-text-muted">Ticket promedio</p>
                <p className="text-h3 font-bold text-text-primary">Bs. {stats.avg_ticket.toFixed(2)}</p>
              </div>
            </div>
          </Card>
        </div>
        {lowStock.length > 0 && (
          <Card>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-status-warning">
                <AlertTriangle size={16} />
                <span className="text-body-sm font-medium">Stock bajo ({lowStock.length})</span>
              </div>
              {lowStock.slice(0, 5).map((p: any) => (
                <div key={p.id} className="flex justify-between text-caption">
                  <span className="text-text-secondary">{p.name}</span>
                  <span className="text-status-error font-medium">{p.stock}</span>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </AdminLayout>
  )
}
