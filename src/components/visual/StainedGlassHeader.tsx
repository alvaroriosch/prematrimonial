import type { ReactNode } from 'react'

type StainedGlassHeaderProps = {
  children: ReactNode
}

export function StainedGlassHeader({ children }: StainedGlassHeaderProps) {
  return (
    <div className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            'radial-gradient(ellipse at 18% 0%, var(--color-rose-soft) 0%, transparent 58%)',
            'radial-gradient(ellipse at 82% 0%, var(--color-marian-soft) 0%, transparent 54%)',
            'radial-gradient(ellipse at 50% 120%, var(--color-gold-soft) 0%, transparent 46%)',
            'linear-gradient(180deg, var(--color-ivory-deep), var(--color-ivory))',
          ].join(', '),
        }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}
