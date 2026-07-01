import React from 'react'
import clsx from 'clsx'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost'
  loading?: boolean
  size?: 'sm' | 'md' | 'lg'
}

export function Button({ variant = 'primary', loading, size = 'md', className, children, disabled, ...props }: ButtonProps) {
  return (
    <button className={clsx(
      'inline-flex items-center justify-center font-medium rounded-xl transition-all active:scale-95',
      size === 'sm' && 'px-3 py-2 text-caption',
      size === 'md' && 'px-4 py-3 text-body-sm',
      size === 'lg' && 'px-6 py-4 text-body',
      variant === 'primary' && 'bg-accent text-white hover:bg-accent-hover disabled:opacity-50',
      variant === 'secondary' && 'bg-bg-tertiary text-text-secondary border border-border-light hover:bg-white/10',
      variant === 'ghost' && 'text-text-secondary hover:text-text-primary hover:bg-white/5',
      className
    )} disabled={disabled || loading} {...props}>
      {loading ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" /> : null}
      {children}
    </button>
  )
}
