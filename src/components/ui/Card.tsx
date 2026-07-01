import React from 'react'
import clsx from 'clsx'

interface CardProps { children: React.ReactNode; className?: string; padding?: 'sm' | 'md' | 'lg' }

export function Card({ children, className, padding = 'md' }: CardProps) {
  return (
    <div className={clsx(
      'bg-bg-secondary border border-border-subtle rounded-2xl',
      padding === 'sm' && 'p-3',
      padding === 'md' && 'p-4',
      padding === 'lg' && 'p-6',
      className
    )}>
      {children}
    </div>
  )
}
