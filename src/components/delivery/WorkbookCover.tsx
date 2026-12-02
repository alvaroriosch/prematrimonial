import { useState } from 'react'
import { itinerary } from '../../data/loadItinerary.ts'
import { useCouple } from '../../hooks/useCouple.ts'
import { useProgress } from '../../hooks/useProgress.ts'
import { coupleNames } from '../../lib/deliveryView.ts'
import { IconRings } from '../visual/IconRings.tsx'
import { OrnamentDivider } from '../visual/OrnamentDivider.tsx'
import { ParchmentCard } from '../visual/ParchmentCard.tsx'

function longDate(date: Date) {
  return new Intl.DateTimeFormat('es', { dateStyle: 'long' }).format(date)
}

export function WorkbookCover() {
  const { couple } = useCouple()
  const { fillFor, completedCount } = useProgress()
  const [today] = useState(() => longDate(new Date()))
  const done = itinerary.modules.filter((module) => fillFor(module.number).completed)

  return (
    <ParchmentCard className="workbook-cover">
      <div className="flex flex-col items-center gap-4 text-center">
        <IconRings className="h-12 w-12 text-marian-ink" />
        <p className="font-serif text-2xl leading-tight text-text-muted">Cuaderno de encuentro</p>
        <h2 className="font-serif text-4xl leading-tight font-medium text-balance">de los 18 módulos</h2>
        <OrnamentDivider className="w-36" />
        <p className="font-serif text-2xl leading-snug">{itinerary.meta.name}</p>
        <p className="max-w-md text-base leading-relaxed">{itinerary.meta.organization}</p>
        <p className="font-serif text-3xl leading-snug">{coupleNames(couple)}</p>
        <p className="text-base">{today}</p>
        <p className="text-base">
          Encuentros hechos: {completedCount} de {itinerary.modules.length}
        </p>
      </div>
      {done.length > 0 ? (
        <ul className="mx-auto mt-6 flex max-w-md list-disc flex-col gap-1 pl-5 text-left text-base leading-relaxed">
          {done.map((module) => (
            <li key={module.number}>
              {module.number}. {module.title}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-center text-base leading-relaxed">Todavía no hay encuentros completos.</p>
      )}
      <p className="mx-auto mt-6 max-w-md text-center text-base leading-relaxed">
        Esta carátula es el frontispicio del cuaderno de la pareja. No es el certificado oficial de la Vicaría.{' '}
        {itinerary.meta.instructions.certification}
      </p>
    </ParchmentCard>
  )
}
