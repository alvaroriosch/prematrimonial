import { Link } from 'react-router-dom'
import { ImportNotebookButton } from '../components/ui/ImportNotebookButton.tsx'
import { itinerary } from '../data/loadItinerary.ts'
import { useNotebookDrop } from '../hooks/useNotebookDrop.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { blockSurface } from '../lib/blockTone.ts'

function statusLabel(percent: number) {
  if (percent >= 100) return 'Completo'
  if (percent > 0) return 'En curso'
  return 'Sin empezar'
}

export function IndexPage() {
  const { percent, fillFor } = useProgress()
  const drop = useNotebookDrop()

  return (
    <div
      className={`flex flex-col gap-8 rounded-md ${drop.dragOver ? 'ring-2 ring-marian-ink ring-offset-4 ring-offset-ivory' : ''}`}
      {...drop.dropProps}
    >
      <header className="flex flex-col gap-4">
        <h1 className="font-serif text-4xl leading-tight font-medium">{itinerary.meta.name}</h1>
        <div
          className="h-2 overflow-hidden rounded-full bg-ivory-deep"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progreso"
        >
          <div className="h-full bg-sage" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-base">{percent}%</p>
      </header>

      {itinerary.blocks.map((block) => {
        const modules = block.moduleNumbers.flatMap((number) => {
          const module = itinerary.modules.find((item) => item.number === number)
          return module ? [module] : []
        })

        return (
          <section key={block.id} className="flex flex-col gap-3">
            <div className={`rounded-md border border-border px-5 py-4 ${blockSurface[block.colorToken]}`}>
              <h2 className="font-serif text-2xl leading-tight font-medium">{block.name}</h2>
              <p className="mt-2 text-base leading-relaxed">{block.experience}</p>
              <p className="mt-2 text-base leading-relaxed">{block.purpose}</p>
            </div>
            <ul className="flex flex-col gap-3">
              {modules.map((module) => {
                const modulePercentValue = fillFor(module.number).percent
                return (
                  <li key={module.number}>
                    <Link
                      to={`/encuentro/${module.number}`}
                      className="block rounded-md border border-border bg-surface px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
                    >
                      <p className="font-serif text-xl leading-snug font-medium">
                        {module.number}. {module.title}
                      </p>
                      <p className="mt-2 text-base">
                        {statusLabel(modulePercentValue)} · {modulePercentValue}%
                      </p>
                      <div
                        className="mt-3 h-1.5 overflow-hidden rounded-full bg-ivory-deep"
                        role="progressbar"
                        aria-valuenow={modulePercentValue}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${module.title}: ${modulePercentValue}%`}
                      >
                        <div className="h-full bg-sage" style={{ width: `${modulePercentValue}%` }} />
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}

      <div className="flex flex-col items-start gap-3 print:hidden">
        <Link
          to="/entrega"
          className="rounded-sm border border-border bg-surface px-4 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
        >
          Entrega
        </Link>
        <ImportNotebookButton onFile={(file) => void drop.takeFile(file)} />
        <p className="text-base">o arrastra el archivo aquí</p>
        {drop.notice ? (
          <p role="status" className="text-base">
            {drop.notice}
          </p>
        ) : null}
      </div>
    </div>
  )
}
