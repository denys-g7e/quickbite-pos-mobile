import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  icon?: React.ReactNode
}

export function Input({ label, icon, className, ...props }: InputProps) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-label font-medium text-text-secondary">{label}</label>}
      <div className="relative">
        {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">{icon}</div>}
        <input className={`w-full bg-bg-tertiary border border-border-light rounded-xl px-4 py-3 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/50 ${icon ? 'pl-9' : ''} ${className || ''}`} {...props} />
      </div>
    </div>
  )
}
