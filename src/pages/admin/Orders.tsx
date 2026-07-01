import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { api } from '../../lib/db'
import { ShoppingCart, Download, FileSpreadsheet, Eye } from 'lucide-react'

const paymentLabels: Record<string, string> = {
  efectivo: 'Efectivo', tarjeta: 'Tarjeta', qr: 'QR', transferencia: 'Transferencia'
}

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([])
  const [selected, setSelected] = useState<any | null>(null)

  useEffect(() => { loadData() }, [])

  const loadData = () => setOrders(api.orders.list({ limit: 50 }))

  const viewDetails = (id: number) => {
    const order = api.orders.getById(id)
    setSelected(order)
  }

  const exportCSV = () => {
    const headers = ['N°', 'Cliente', 'Total', 'Método', 'Fecha', 'Estado']
    const rows = orders.map((o) => [
      o.order_number, o.customer_name || 'Consumidor Final', o.total.toFixed(2),
      paymentLabels[o.payment_method as keyof typeof paymentLabels] || o.payment_method,
      o.created_at, o.status
    ])
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `ordenes_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportSIN = () => {
    api.orders.exportSin()
  }

  return (
    <AdminLayout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-h2 font-bold text-text-primary">Órdenes</h1>
          <div className="flex gap-2">
            <button onClick={exportCSV} className="p-2.5 rounded-xl bg-bg-tertiary border border-border-light text-text-secondary min-w-[44px] min-h-[44px] flex items-center justify-center">
              <Download size={18} />
            </button>
            <button onClick={exportSIN} className="p-2.5 rounded-xl bg-bg-tertiary border border-border-light text-text-secondary min-w-[44px] min-h-[44px] flex items-center justify-center">
              <FileSpreadsheet size={18} />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {orders.map((o) => (
            <Card key={o.id} padding="sm" className="cursor-pointer active:scale-[0.98] transition-all" onClick={() => viewDetails(o.id)}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <ShoppingCart size={18} className="text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-body-sm font-medium text-text-primary">{o.order_number}</p>
                    <span className={`text-caption px-1.5 py-0.5 rounded ${o.status === 'completed' ? 'bg-green-500/20 text-green-400' : o.status === 'cancelled' ? 'bg-status-error/20 text-status-error' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      {o.status}
                    </span>
                  </div>
                  <p className="text-caption text-text-muted truncate">
                    {o.customer_name || 'Consumidor Final'} · {o.created_at?.slice(0, 16)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-body-sm font-bold text-text-primary">Bs. {o.total.toFixed(2)}</p>
                  <Eye size={14} className="text-text-muted ml-auto" />
                </div>
              </div>
            </Card>
          ))}
          {orders.length === 0 && (
            <p className="text-center text-body-sm text-text-muted py-8">No hay órdenes</p>
          )}
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={`Orden ${selected?.order_number || ''}`} size="lg">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-body-sm">
              <div><span className="text-text-muted">Cliente:</span><p className="text-text-primary font-medium">{selected.customer_name || 'Consumidor Final'}</p></div>
              <div><span className="text-text-muted">NIT:</span><p className="text-text-primary font-medium">{selected.customer_nit || '-'}</p></div>
              <div><span className="text-text-muted">Servicio:</span><p className="text-text-primary font-medium">{selected.service_type}</p></div>
              <div><span className="text-text-muted">Mesa:</span><p className="text-text-primary font-medium">{selected.table_number || '-'}</p></div>
              <div><span className="text-text-muted">Método:</span><p className="text-text-primary font-medium">{paymentLabels[selected.payment_method as keyof typeof paymentLabels] || selected.payment_method}</p></div>
              <div><span className="text-text-muted">Empleado:</span><p className="text-text-primary font-medium">{selected.employee_name}</p></div>
            </div>

            <div className="border-t border-border-subtle pt-3">
              <p className="text-label font-medium text-text-secondary mb-2">Productos</p>
              <div className="space-y-2">
                {selected.items?.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-body-sm">
                    <span className="text-text-primary">{item.quantity}x {item.product_name}</span>
                    <span className="text-text-secondary">Bs. {item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border-subtle pt-3 space-y-1 text-body-sm">
              <div className="flex justify-between"><span className="text-text-muted">Subtotal</span><span className="text-text-secondary">Bs. {selected.subtotal.toFixed(2)}</span></div>
              {selected.discount > 0 && <div className="flex justify-between"><span className="text-text-muted">Descuento</span><span className="text-status-error">-Bs. {selected.discount.toFixed(2)}</span></div>}
              <div className="flex justify-between text-title font-bold text-text-primary"><span>Total</span><span>Bs. {selected.total.toFixed(2)}</span></div>
              {selected.payment_method === 'efectivo' && (
                <div className="flex justify-between pt-1"><span className="text-text-muted">Cambio</span><span className="text-text-secondary">Bs. {selected.change?.toFixed(2) || '0.00'}</span></div>
              )}
            </div>

            <Button variant="secondary" className="w-full" onClick={() => setSelected(null)}>Cerrar</Button>
          </div>
        )}
      </Modal>
    </AdminLayout>
  )
}
