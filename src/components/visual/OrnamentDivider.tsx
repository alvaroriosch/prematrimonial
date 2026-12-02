import { IconCross } from './IconCross.tsx'

type OrnamentDividerProps = {
  className?: string
}

export function OrnamentDivider({ className = '' }: OrnamentDividerProps) {
  return (
    <div aria-hidden="true" className={`flex items-center gap-3 text-gold ${className}`}>
      <span className="h-px flex-1 bg-gold/70" />
      <IconCross className="size-3.5" />
      <span className="h-px flex-1 bg-gold/70" />
    </div>
  )
}
