import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import clsx from 'clsx'

interface ModalProps { isOpen: boolean; onClose: () => void; title?: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' }

export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div className={clsx(
        'relative bg-bg-secondary rounded-t-2xl sm:rounded-2xl border border-border-subtle w-full max-h-[90vh] overflow-y-auto animate-slide-up',
        size === 'sm' && 'sm:max-w-sm',
        size === 'md' && 'sm:max-w-lg',
        size === 'lg' && 'sm:max-w-2xl'
      )} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-bg-secondary z-10 flex items-center justify-between p-4 border-b border-border-subtle">
          {title && <h2 className="text-title font-semibold text-text-primary">{title}</h2>}
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 text-text-muted"><X size={18} /></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
      <style>{`@keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } } .animate-slide-up { animation: slide-up 0.25s ease-out; }`}</style>
    </div>
  )
}
