import type { ReactNode } from 'react'

type ParchmentCardProps = {
  children: ReactNode
  className?: string
}

export function ParchmentCard({ children, className = '' }: ParchmentCardProps) {
  return (
    <div
      className={`parchment-card rounded-md border border-gold-soft bg-parchment px-6 py-8 shadow-[0_10px_28px_rgba(63,58,69,0.05)] sm:px-10 sm:py-10 ${className}`}
    >
      {children}
    </div>
  )
}
