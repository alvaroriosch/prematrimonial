import { Link } from 'react-router-dom'
import type { Moment } from '../../types/models.ts'

type MomentNavProps = {
  moduleNumber: number
  moments: Moment[]
  activeId: string
}

export function MomentNav({ moduleNumber, moments, activeId }: MomentNavProps) {
  return (
    <nav aria-label="Momentos" className="print:hidden lg:sticky lg:top-6">
      <ul className="flex gap-2 overflow-x-auto pb-1 lg:max-h-[calc(100vh-3rem)] lg:flex-col lg:overflow-y-auto lg:pb-0">
        {moments.map((moment) => {
          const active = moment.id === activeId
          return (
            <li key={moment.id} className="shrink-0 lg:shrink">
              <Link
                to={`/encuentro/${moduleNumber}?moment=${moment.id}`}
                aria-current={active ? 'true' : undefined}
                className={[
                  'block rounded-full border px-3 py-2 text-base leading-snug outline-none lg:w-full lg:rounded-sm lg:text-left',
                  'focus-visible:ring-2 focus-visible:ring-marian-ink',
                  active ? 'border-rose bg-rose-soft' : 'border-border bg-surface hover:border-marian',
                ].join(' ')}
              >
                {moment.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
