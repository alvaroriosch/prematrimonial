import { useEffect, useRef } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ModuleHeader } from '../components/module/ModuleHeader.tsx'
import { MomentNav } from '../components/module/MomentNav.tsx'
import { MomentView } from '../components/module/MomentView.tsx'
import { itinerary } from '../data/loadItinerary.ts'
import { ReadAloudProvider } from '../hooks/ReadAloudProvider.tsx'
import { contentForMoment } from '../lib/momentContent.ts'
import type { ItineraryModule } from '../types/models.ts'

function encounterHref(module: ItineraryModule) {
  return `/encuentro/${module.number}`
}

const stepClass =
  'rounded-sm border border-border bg-surface px-4 py-2 text-base leading-snug outline-none focus-visible:ring-2 focus-visible:ring-marian-ink'

export function ModulePage() {
  const { number } = useParams()
  const [params] = useSearchParams()
  const parsed = Number(number)
  const module = itinerary.modules.find((item) => item.number === parsed)
  const requested = params.get('moment')
  const activeId =
    module && module.moments.some((moment) => moment.id === requested)
      ? (requested ?? '')
      : (module?.moments[0]?.id ?? '')
  const place = useRef<string | null>(null)

  useEffect(() => {
    if (!module) {
      document.title = itinerary.meta.name
      return
    }
    document.title = `${module.number}. ${module.title}`
  }, [module])

  useEffect(() => {
    if (!module || !activeId) return
    const key = `${module.number}:${activeId}`
    if (place.current === key) return
    const previous = place.current
    place.current = key
    if (previous === null) {
      if (!requested) return
      document.getElementById(`momento-${activeId}`)?.scrollIntoView({ block: 'start' })
      return
    }
    if (previous.startsWith(`${module.number}:`)) {
      document.getElementById(`momento-${activeId}`)?.scrollIntoView({ block: 'start' })
      return
    }
    window.scrollTo({ top: 0 })
  }, [module, activeId, requested])

  if (!module) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-base leading-relaxed">No hay un encuentro con ese número.</p>
        <Link to="/itinerario" className={stepClass}>
          Itinerario
        </Link>
      </div>
    )
  }

  const block = itinerary.blocks.find((item) => item.id === module.blockId)
  const index = itinerary.modules.findIndex((item) => item.number === module.number)
  const previous = itinerary.modules[index - 1]
  const next = itinerary.modules[index + 1]

  return (
    <ReadAloudProvider moduleKey={`${module.number}:${activeId}`}>
      <div className="flex flex-col gap-8">
        <ModuleHeader module={module} block={block} />
        <EncounterSteps previous={previous} next={next} />
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-10">
          <MomentNav moduleNumber={module.number} moments={module.moments} activeId={activeId} />
          <div className="min-w-0">
            {module.moments.map((moment) => {
              const active = moment.id === activeId
              return (
                <div key={moment.id} className={active ? 'print:mb-10' : 'show-in-print hidden print:mb-10'}>
                  <MomentView
                    moduleNumber={module.number}
                    moment={moment}
                    content={contentForMoment(itinerary, module, moment)}
                    embedVideos={active}
                  />
                </div>
              )
            })}
          </div>
        </div>
        {module.deliveryNotes ? (
          <p className="text-base leading-relaxed text-text-muted">{module.deliveryNotes}</p>
        ) : null}
        <EncounterSteps previous={previous} next={next} />
      </div>
    </ReadAloudProvider>
  )
}

function EncounterSteps({
  previous,
  next,
}: {
  previous: ItineraryModule | undefined
  next: ItineraryModule | undefined
}) {
  if (!previous && !next) return null

  return (
    <nav aria-label="Encuentros" className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between print:hidden">
      {previous ? (
        <Link to={encounterHref(previous)} className={stepClass}>
          Anterior · {previous.number}. {previous.title}
        </Link>
      ) : null}
      {next ? (
        <Link to={encounterHref(next)} className={`${stepClass} sm:ml-auto sm:text-right`}>
          Siguiente · {next.number}. {next.title}
        </Link>
      ) : null}
    </nav>
  )
}
