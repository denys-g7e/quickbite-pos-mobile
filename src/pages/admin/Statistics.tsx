import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { api } from '../../lib/db'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import clsx from 'clsx'

type Period = 'day' | 'week' | 'month' | 'year'
type Tab = 'ventas' | 'productos' | 'metodos' | 'empleados'

const periods: { key: Period; label: string }[] = [
  { key: 'day', label: 'Hoy' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mes' },
  { key: 'year', label: 'Año' },
]

const tabs: { key: Tab; label: string }[] = [
  { key: 'ventas', label: 'Ventas' },
  { key: 'productos', label: 'Productos' },
  { key: 'metodos', label: 'Métodos' },
  { key: 'empleados', label: 'Empleados' },
]

const paymentLabels: Record<string, string> = {
  efectivo: 'Efectivo', tarjeta: 'Tarjeta', qr: 'QR', transferencia: 'Transferencia'
}

const paymentColors: Record<string, string> = {
  efectivo: '#4CAF50', tarjeta: '#2196F3', qr: '#9C27B0', transferencia: '#FF9800'
}

export default function Statistics() {
  const [period, setPeriod] = useState<Period>('day')
  const [tab, setTab] = useState<Tab>('ventas')
  const [stats, setStats] = useState({ total_sales: 0, total_orders: 0, avg_ticket: 0 })
  const [hourlySales, setHourlySales] = useState<any[]>([])
  const [topProducts, setTopProducts] = useState<any[]>([])
  const [paymentDist, setPaymentDist] = useState<any[]>([])
  const [employeeSales, setEmployeeSales] = useState<any[]>([])

  useEffect(() => { loadData() }, [period])

  const loadData = () => {
    setStats(api.orders.getStats(period))
    setHourlySales(api.orders.getHourlySales(period))
    setTopProducts(api.orders.getTopProducts(period))
    setPaymentDist(api.orders.getPaymentMethodDistribution(period))
    setEmployeeSales(api.orders.getEmployeeSales(period))
  }

  return (
    <AdminLayout>
      <div className="space-y-4">
        <h1 className="text-h2 font-bold text-text-primary">Estadísticas</h1>

        <div className="flex bg-bg-tertiary rounded-xl p-1">
          {periods.map((p) => (
            <button key={p.key} onClick={() => setPeriod(p.key)}
              className={clsx('flex-1 py-2.5 text-body-sm font-medium rounded-lg transition-all min-h-[44px]',
                period === p.key ? 'bg-accent text-white' : 'text-text-muted'
              )}>
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Card padding="sm" className="text-center">
            <p className="text-label text-text-muted">Ventas</p>
            <p className="text-h3 font-bold text-text-primary">Bs. {stats.total_sales.toFixed(1)}</p>
          </Card>
          <Card padding="sm" className="text-center">
            <p className="text-label text-text-muted">Órdenes</p>
            <p className="text-h3 font-bold text-text-primary">{stats.total_orders}</p>
          </Card>
          <Card padding="sm" className="text-center">
            <p className="text-label text-text-muted">Ticket</p>
            <p className="text-h3 font-bold text-text-primary">Bs. {stats.avg_ticket.toFixed(1)}</p>
          </Card>
        </div>

        <div className="flex bg-bg-tertiary rounded-xl p-1">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={clsx('flex-1 py-2.5 text-caption font-medium rounded-lg transition-all min-h-[44px]',
                tab === t.key ? 'bg-accent text-white' : 'text-text-muted'
              )}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'ventas' && (
          <Card>
            <p className="text-body-sm font-medium text-text-primary mb-3">Ventas por hora</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourlySales}>
                <XAxis dataKey="hour" tick={{ fill: '#8E8E93', fontSize: 11 }} />
                <YAxis tick={{ fill: '#8E8E93', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1C1C1E', border: '1px solid #2C2C2E', borderRadius: 8, color: '#FFF' }} />
                <Bar dataKey="total" fill="#FF6B35" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {tab === 'productos' && (
          <Card>
            <p className="text-body-sm font-medium text-text-primary mb-3">Top productos</p>
            <div className="space-y-3">
              {topProducts.map((p, i) => (
                <div key={i}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span className="text-text-primary truncate flex-1">{p.product_name}</span>
                    <span className="text-text-secondary ml-2">Bs. {p.total_sales.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-bg-tertiary rounded-full h-2">
                    <div className="bg-accent h-2 rounded-full" style={{ width: `${Math.min((p.total_sales / topProducts[0]?.total_sales) * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
              {topProducts.length === 0 && <p className="text-caption text-text-muted">Sin datos</p>}
            </div>
          </Card>
        )}

        {tab === 'metodos' && (
          <Card>
            <p className="text-body-sm font-medium text-text-primary mb-3">Métodos de pago</p>
            <div className="space-y-3">
              {paymentDist.map((p, i) => (
                <div key={i}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span className="text-text-primary">{paymentLabels[p.payment_method] || p.payment_method}</span>
                    <span className="text-text-secondary">Bs. {p.total.toFixed(2)} ({p.count} ops)</span>
                  </div>
                  <div className="w-full bg-bg-tertiary rounded-full h-2">
                    <div className="h-2 rounded-full" style={{ width: `${Math.min((p.total / paymentDist[0]?.total) * 100, 100)}%`, backgroundColor: paymentColors[p.payment_method] || '#FF6B35' }} />
                  </div>
                </div>
              ))}
              {paymentDist.length === 0 && <p className="text-caption text-text-muted">Sin datos</p>}
            </div>
          </Card>
        )}

        {tab === 'empleados' && (
          <Card>
            <p className="text-body-sm font-medium text-text-primary mb-3">Ventas por empleado</p>
            <div className="space-y-3">
              {employeeSales.map((e, i) => (
                <div key={i}>
                  <div className="flex justify-between text-body-sm mb-1">
                    <span className="text-text-primary">{e.name}</span>
                    <span className="text-text-secondary">Bs. {e.total_sales.toFixed(2)} ({e.order_count} ords)</span>
                  </div>
                  <div className="w-full bg-bg-tertiary rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${Math.min((e.total_sales / employeeSales[0]?.total_sales) * 100, 100)}%` }} />
                  </div>
                </div>
              ))}
              {employeeSales.length === 0 && <p className="text-caption text-text-muted">Sin datos</p>}
            </div>
          </Card>
        )}
      </div>
    </AdminLayout>
  )
}
