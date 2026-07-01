import React, { useState, useEffect } from 'react'
import { useCartStore } from '../../store/cartStore'
import { api } from '../../lib/db'
import ProductGrid from '../../components/pos/ProductGrid'
import OrderModal from '../../components/pos/OrderModal'
import PaymentModal from '../../components/pos/PaymentModal'
import { ShoppingCart, ArrowRight, X } from 'lucide-react'

export default function POS() {
  const { items, total, clearCart, itemCount, customer, serviceType, tableNumber, setCustomer, setServiceType, setTableNumber } = useCartStore()
  const [products, setProducts] = useState<any[]>([])
  const [showOrderModal, setShowOrderModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showCart, setShowCart] = useState(false)

  useEffect(() => {
    api.products.getAll().then(setProducts).catch(console.error)
  }, [])

  const handleProceedToPayment = () => {
    setShowOrderModal(true)
  }

  const handleOrderConfirmed = () => {
    setShowOrderModal(false)
    setShowPaymentModal(true)
  }

  return (
    <div className="h-screen bg-bg-primary flex flex-col">
      <div className="flex-1 overflow-hidden flex flex-col">
        <ProductGrid products={products} />
      </div>

      {showCart && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setShowCart(false)} />
      )}
      <div className={`fixed bottom-0 left-0 right-0 z-50 bg-bg-secondary border-t border-border-subtle rounded-t-2xl transition-all ${showCart ? 'max-h-[70vh]' : 'max-h-16'}`}>
        <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setShowCart(!showCart)}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingCart size={20} className="text-text-primary" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-accent text-white text-caption rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </div>
            <span className="text-body-sm text-text-primary font-medium">{itemCount} artículo{itemCount !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-body font-bold text-accent">${total.toFixed(2)}</span>
            {showCart ? <X size={18} className="text-text-muted" /> : <ShoppingCart size={18} className="text-text-muted" />}
          </div>
        </div>

        {showCart && (
          <div className="px-4 pb-4 overflow-y-auto max-h-[calc(70vh-64px)] space-y-2">
            {items.length === 0 ? (
              <p className="text-body-sm text-text-muted text-center py-8">Carrito vacío</p>
            ) : (
              items.map((item, i) => (
                <div key={i} className="flex items-center justify-between bg-bg-tertiary rounded-xl p-3">
                  <div className="flex-1">
                    <p className="text-body-sm text-text-primary font-medium">{item.name}</p>
                    <p className="text-caption text-text-muted">${item.price.toFixed(2)} x {item.quantity}</p>
                  </div>
                  <p className="text-body-sm text-text-primary font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))
            )}

            <div className="flex gap-2 pt-2">
              <button onClick={handleProceedToPayment}
                className="flex-1 bg-accent text-white rounded-xl py-3 text-body-sm font-medium flex items-center justify-center gap-2 hover:bg-accent-hover transition-colors">
                Ver carrito <ArrowRight size={16} />
              </button>
              <button onClick={() => { clearCart(); setShowCart(false) }}
                className="px-4 py-3 bg-bg-tertiary text-text-muted rounded-xl text-body-sm hover:bg-status-error/20 hover:text-status-error transition-colors">
                Limpiar
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="pb-20" />

      {customer && serviceType && (
        <button onClick={() => setShowOrderModal(true)}
          className="fixed bottom-20 left-4 right-4 bg-accent text-white rounded-xl py-3 text-body-sm font-medium shadow-lg z-30 flex items-center justify-center gap-2">
          Orden: {customer} — {serviceType} {tableNumber ? `Mesa ${tableNumber}` : ''} <ArrowRight size={16} />
        </button>
      )}

      {showOrderModal && (
        <OrderModal
          onClose={() => setShowOrderModal(false)}
          onConfirm={handleOrderConfirmed}
        />
      )}
      {showPaymentModal && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          onSuccess={() => { clearCart(); setShowPaymentModal(false); setShowCart(false) }}
        />
      )}
    </div>
  )
}
