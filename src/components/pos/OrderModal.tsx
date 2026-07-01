import React, { useState } from 'react'
import { useCartStore } from '../../store/cartStore'
import { api } from '../../lib/db'
import { User, Phone, FileText, Hash, ClipboardList, ChevronRight, X } from 'lucide-react'

interface OrderModalProps {
  onClose: () => void
  onConfirm: () => void
}

const TABLE_NUMBERS = Array.from({ length: 16 }, (_, i) => i + 1)

export default function OrderModal({ onClose, onConfirm }: OrderModalProps) {
  const { customer, setCustomer, serviceType, setServiceType, tableNumber, setTableNumber, items } = useCartStore()
  const [customerName, setCustomerName] = useState(customer || '')
  const [phone, setPhone] = useState('')
  const [nit, setNit] = useState('')
  const [type, setType] = useState(serviceType || 'Mesa')
  const [table, setTable] = useState(tableNumber || 1)
  const [notes, setNotes] = useState('')
  const [frequent, setFrequent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handlePhoneBlur = async () => {
    if (!phone) return
    setLoading(true)
    try {
      const history = await api.orders.getCustomerHistory(phone)
      if (history && history.length >= 3) {
        setFrequent(true)
        if (!customerName) setCustomerName(history[0].customerName || '')
      }
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = () => {
    setCustomer(customerName)
    setServiceType(type)
    if (type === 'Mesa') setTableNumber(table)
    else setTableNumber(0)
    onConfirm()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full bg-bg-primary rounded-t-2xl max-h-[85vh] overflow-y-auto">
        <div className="sticky top-0 bg-bg-primary z-10 flex items-center justify-between p-4 border-b border-border-subtle">
          <h2 className="text-body font-bold text-text-primary">Detalles de la orden</h2>
          <button onClick={onClose} className="p-1 text-text-muted hover:text-text-primary">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="relative">
            <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="text" placeholder="Nombre del cliente" value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-bg-secondary border border-border-light rounded-xl pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent" />
          </div>

          <div className="relative">
            <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="tel" placeholder="Teléfono" value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={handlePhoneBlur}
              className="w-full bg-bg-secondary border border-border-light rounded-xl pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent" />
          </div>
          {loading && <p className="text-caption text-text-muted">Buscando cliente...</p>}
          {frequent && (
            <div className="p-3 rounded-xl bg-accent/10 border border-accent/20">
              <p className="text-caption text-accent font-medium">Cliente frecuente</p>
            </div>
          )}

          <div className="relative">
            <FileText size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="text" placeholder="NIT" value={nit}
              onChange={(e) => setNit(e.target.value)}
              className="w-full bg-bg-secondary border border-border-light rounded-xl pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent" />
          </div>

          <div>
            <label className="text-caption text-text-muted block mb-2">Tipo de servicio</label>
            <div className="flex gap-2">
              {['Mesa', 'Para llevar', 'Delivery'].map((t) => (
                <button key={t} onClick={() => setType(t)}
                  className={`flex-1 py-2.5 rounded-xl text-body-sm font-medium transition-colors ${type === t ? 'bg-accent text-white' : 'bg-bg-secondary text-text-muted border border-border-light'}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {type === 'Mesa' && (
            <div>
              <label className="text-caption text-text-muted block mb-2">Número de mesa</label>
              <div className="grid grid-cols-4 gap-2">
                {TABLE_NUMBERS.map((n) => (
                  <button key={n} onClick={() => setTable(n)}
                    className={`py-2.5 rounded-xl text-body-sm font-medium transition-colors ${table === n ? 'bg-accent text-white' : 'bg-bg-secondary text-text-muted border border-border-light'}`}>
                    {n}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="relative">
            <ClipboardList size={16} className="absolute left-3 top-3 text-text-muted" />
            <textarea placeholder="Notas" value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full bg-bg-secondary border border-border-light rounded-xl pl-9 pr-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent resize-none" />
          </div>
        </div>

        <div className="p-4 border-t border-border-subtle">
          <button onClick={handleContinue}
            className="w-full bg-accent text-white rounded-xl py-3 text-body-sm font-medium flex items-center justify-center gap-2 hover:bg-accent-hover transition-colors">
            Continuar <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
