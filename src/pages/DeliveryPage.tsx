import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ImportNotebookButton } from '../components/ui/ImportNotebookButton.tsx'
import { DeliveryAnswers } from '../components/delivery/DeliveryAnswers.tsx'
import { WorkbookCover } from '../components/delivery/WorkbookCover.tsx'
import { itinerary } from '../data/loadItinerary.ts'
import { useNotebook } from '../hooks/notebookContext.ts'
import { useNotebookDrop } from '../hooks/useNotebookDrop.ts'
import { useCouple } from '../hooks/useCouple.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { blockSurface } from '../lib/blockTone.ts'
import { deliveryMailto } from '../lib/exportPrint.ts'
import { exportSizeNote, totalMediaBytes } from '../lib/mediaFiles.ts'
import { SourceLink } from '../components/module/SourceLink.tsx'

const actionClass =
  'rounded-sm border border-border bg-surface px-4 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink disabled:cursor-not-allowed disabled:opacity-60'

function statusLabel(percent: number) {
  if (percent >= 100) return 'Completo'
  if (percent > 0) return 'En curso'
  return 'Sin empezar'
}

export function DeliveryPage() {
  const { downloadNotebook, bundle } = useNotebook()
  const { couple } = useCouple()
  const { fillFor } = useProgress()
  const drop = useNotebookDrop()
  const [exportNote, setExportNote] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const sizeNote = exportSizeNote(totalMediaBytes(bundle.answers))
  const { instructions } = itinerary.meta

  async function onExport() {
    if (exporting) return
    setExporting(true)
    const result = await downloadNotebook()
    setExporting(false)
    if (!result.ok) {
      setExportNote(result.message)
      return
    }
    setExportNote(result.note ?? `Listo: ${result.filename}.`)
  }

  return (
    <div
      className={`flex flex-col gap-10 rounded-md ${drop.dragOver ? 'ring-2 ring-marian-ink ring-offset-4 ring-offset-ivory' : ''}`}
      {...drop.dropProps}
    >
      <section className="order-1 flex flex-col gap-6 print:order-2">
        <header className="flex flex-col gap-3">
          <h1 className="font-serif text-4xl leading-tight font-medium">Entrega</h1>
          <p className="text-base leading-relaxed">
            Checklist de los 18 encuentros, carátula del cuaderno y archivo para el correo.
          </p>
        </header>
        {itinerary.blocks.map((block) => {
          const modules = block.moduleNumbers.flatMap((number) => {
            const module = itinerary.modules.find((item) => item.number === number)
            return module ? [module] : []
          })
          return (
            <section key={block.id} className="flex flex-col gap-3">
              <h2 className={`rounded-md border border-border px-4 py-3 font-serif text-2xl leading-tight font-medium ${blockSurface[block.colorToken]}`}>
                {block.name}
              </h2>
              <ul className="flex flex-col gap-2">
                {modules.map((module) => {
                  const percent = fillFor(module.number).percent
                  return (
                    <li key={module.number}>
                      <Link
                        to={`/encuentro/${module.number}`}
                        className="flex flex-col gap-1 rounded-md border border-border bg-surface px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
                      >
                        <span className="font-serif text-xl leading-snug">
                          {module.number}. {module.title}
                        </span>
                        <span className="text-base">
                          {statusLabel(percent)} · {percent}%
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
        <div className="flex flex-col gap-3 text-base leading-relaxed">
          <p>{instructions.syncSessions}</p>
          <p>{instructions.retreat}</p>
          <p>{itinerary.meta.syncMeetingUrlNote}</p>
          <p>
            <SourceLink href={itinerary.meta.syncMeetingUrlPublished}>
              {itinerary.meta.syncMeetingUrlPublished}
            </SourceLink>
          </p>
          <p>Formulario de evaluación del encuentro 18.</p>
          <p>
            <SourceLink href={itinerary.meta.evaluationFormUrl}>{itinerary.meta.evaluationFormUrl}</SourceLink>
          </p>
        </div>
      </section>

      <div className="order-2 print:order-1">
        <WorkbookCover />
      </div>

      <section className="order-3 flex flex-col items-start gap-3 print:hidden">
        <button type="button" className={actionClass} onClick={() => window.print()}>
          Guardar como PDF
        </button>
        <p className="text-base leading-relaxed">En el cuadro de impresión, elige Guardar como PDF.</p>
        <button type="button" className={actionClass} disabled={exporting} onClick={() => void onExport()}>
          {exporting ? 'Preparando el archivo…' : 'Exportar cuaderno'}
        </button>
        {sizeNote ? <p className="text-base leading-relaxed">{sizeNote}</p> : null}
        {exportNote ? (
          <p role="status" className="text-base leading-relaxed">
            {exportNote}
          </p>
        ) : null}
        <ImportNotebookButton onFile={(file) => void drop.takeFile(file)} />
        <p className="text-base">o arrastra el archivo aquí</p>
        {drop.notice ? (
          <p role="status" className="text-base leading-relaxed">
            {drop.notice}
          </p>
        ) : null}
        <a href={deliveryMailto(couple)} className={actionClass}>
          Escribir a {itinerary.meta.deliveryEmail}
        </a>
        <p className="text-base leading-relaxed">
          Se abre el correo con asunto y texto. El archivo no se adjunta solo: después de exportar, añádelo tú.
        </p>
      </section>

      <section className="order-4 flex flex-col gap-4 print:order-3">
        <h2 className="font-serif text-3xl leading-tight font-medium print:hidden">Respuestas</h2>
        <DeliveryAnswers />
      </section>
    </div>
  )
}
