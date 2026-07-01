import React, { useState } from 'react'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore } from '../../store/authStore'
import { api } from '../../lib/db'
import { Wallet, CreditCard, QrCode, Banknote, CheckCircle, ArrowLeft, X } from 'lucide-react'

interface PaymentModalProps {
  onClose: () => void
  onSuccess: () => void
}

const PAYMENT_METHODS = [
  { key: 'Efectivo', label: 'Efectivo', icon: Banknote },
  { key: 'Tarjeta', label: 'Tarjeta', icon: CreditCard },
  { key: 'QR', label: 'QR', icon: QrCode },
  { key: 'Transferencia', label: 'Transferencia', icon: Wallet },
]

const HAPPY_HOUR_START = 17
const HAPPY_HOUR_END = 19
const HAPPY_HOUR_DISCOUNT = 0.15

export default function PaymentModal({ onClose, onSuccess }: PaymentModalProps) {
  const { items, total, customer, serviceType, tableNumber, clearCart } = useCartStore()
  const user = useAuthStore((s) => s.user)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [amountReceived, setAmountReceived] = useState('')
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [error, setError] = useState('')

  const now = new Date()
  const currentHour = now.getHours()
  const isHappyHour = currentHour >= HAPPY_HOUR_START && currentHour < HAPPY_HOUR_END
  const discount = isHappyHour ? total * HAPPY_HOUR_DISCOUNT : 0
  const finalTotal = total - discount
  const received = parseFloat(amountReceived) || 0
  const change = received - finalTotal

  const handlePayment = async () => {
    if (!paymentMethod) return
    setError('')
    setProcessing(true)
    try {
      const order = await api.orders.create({
        items,
        total: finalTotal,
        customer,
        serviceType,
        tableNumber,
        paymentMethod,
        amountReceived: paymentMethod === 'Efectivo' ? received : finalTotal,
        change: paymentMethod === 'Efectivo' ? Math.max(0, change) : 0,
        discount,
        discountReason: isHappyHour ? 'Happy Hour' : '',
        userId: user?.id,
      })
      setOrderNumber(order.id || order.number)

      try {
        await api.printer.printCombined(order)
      } catch {
        // printer not available
      }

      setSuccess(true)
    } catch (err: any) {
      setError(err.message || 'Error al procesar el pago')
    } finally {
      setProcessing(false)
    }
  }

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/50" />
        <div className="relative bg-bg-primary rounded-2xl p-8 w-full max-w-sm text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-status-success/20 flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-status-success" />
          </div>
          <h2 className="text-h2 font-bold text-text-primary">Pago exitoso</h2>
          <p className="text-body-sm text-text-muted">Orden #{orderNumber}</p>
          <p className="text-body font-bold text-accent">${finalTotal.toFixed(2)}</p>
          <button onClick={onSuccess}
            className="w-full bg-accent text-white rounded-xl py-3 text-body-sm font-medium hover:bg-accent-hover transition-colors">
            Nueva orden
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full bg-bg-primary rounded-t-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-bg-primary z-10 flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-1 text-text-muted hover:text-text-primary">
              <ArrowLeft size={20} />
            </button>
            <h2 className="text-body font-bold text-text-primary">Pago</h2>
          </div>
          <button onClick={onClose} className="p-1 text-text-muted hover:text-text-primary">
            <X size={20} />
          </button>
        </div>

        <div className="p-4 space-y-5">
          <div className="bg-bg-secondary rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-body-sm text-text-muted">Subtotal</span>
              <span className="text-body-sm text-text-primary">${total.toFixed(2)}</span>
            </div>
            {isHappyHour && (
              <div className="flex justify-between">
                <span className="text-body-sm text-status-success">Happy Hour (-15%)</span>
                <span className="text-body-sm text-status-success">-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-border-subtle">
              <span className="text-body font-bold text-text-primary">Total</span>
              <span className="text-body font-bold text-accent">${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label className="text-caption text-text-muted block mb-2">Método de pago</label>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map(({ key, label, icon: Icon }) => (
                <button key={key} onClick={() => setPaymentMethod(key)}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-body-sm font-medium transition-colors ${paymentMethod === key ? 'bg-accent text-white border-accent' : 'bg-bg-secondary text-text-muted border-border-light'}`}>
                  <Icon size={16} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === 'Efectivo' && (
            <div>
              <label className="text-caption text-text-muted block mb-2">Monto recibido</label>
              <input type="number" placeholder="0.00" value={amountReceived}
                onChange={(e) => setAmountReceived(e.target.value)}
                className="w-full bg-bg-secondary border border-border-light rounded-xl px-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent" />
              {received >= finalTotal && (
                <div className="mt-2 p-3 rounded-xl bg-status-success/10 border border-status-success/20">
                  <span className="text-body-sm text-status-success font-medium">Cambio: ${change.toFixed(2)}</span>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-status-error/10 border border-status-error/20 text-body-sm text-status-error text-center">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-border-subtle">
          <button onClick={handlePayment} disabled={!paymentMethod || processing}
            className="w-full bg-accent text-white rounded-xl py-3 text-body-sm font-medium disabled:opacity-50 hover:bg-accent-hover transition-colors flex items-center justify-center gap-2">
            {processing && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {processing ? 'Procesando...' : `Pagar $${finalTotal.toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  )
}
