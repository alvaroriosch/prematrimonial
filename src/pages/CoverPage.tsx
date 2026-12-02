import { type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { itinerary } from '../data/loadItinerary.ts'
import { useCouple } from '../hooks/useCouple.ts'
import { useNotebookDrop } from '../hooks/useNotebookDrop.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { blockSurface } from '../lib/blockTone.ts'
import { ImportNotebookButton } from '../components/ui/ImportNotebookButton.tsx'
import { SourceLink } from '../components/module/SourceLink.tsx'
import { IconRings } from '../components/visual/IconRings.tsx'
import { OrnamentDivider } from '../components/visual/OrnamentDivider.tsx'
import { ParchmentCard } from '../components/visual/ParchmentCard.tsx'

export function CoverPage() {
  const { couple, setCouple } = useCouple()
  const drop = useNotebookDrop()
  const { started, nextNumber } = useProgress()
  const { instructions } = itinerary.meta

  function onCouple(event: FormEvent<HTMLInputElement>, key: 'personA' | 'personB') {
    setCouple({ ...couple, [key]: event.currentTarget.value })
  }

  return (
    <div
      className={`flex flex-col gap-8 rounded-md ${drop.dragOver ? 'ring-2 ring-marian-ink ring-offset-4 ring-offset-ivory' : ''}`}
      {...drop.dropProps}
    >
      <header className="flex flex-col items-center gap-4 text-center">
        <IconRings className="h-12 w-12 text-marian-ink" />
        <h1 className="font-serif text-4xl leading-tight font-medium text-balance sm:text-5xl">{itinerary.meta.name}</h1>
        <p className="max-w-xl text-base leading-relaxed">{itinerary.meta.organization}</p>
        <OrnamentDivider className="w-36 sm:w-52" />
        <p className="max-w-xl text-base leading-relaxed">{itinerary.meta.description}</p>
        <p className="print:hidden">
          <Link
            to="/ayuda"
            className="text-base text-marian-ink underline decoration-gold underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
          >
            ¿Primera vez?
          </Link>
        </p>
      </header>

      <ul className="flex list-disc flex-col gap-3 pl-5 text-base leading-relaxed">
        {itinerary.meta.itineraryAllows.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="flex flex-col gap-4">
        {itinerary.blocks.map((block) => (
          <section key={block.id} className={`rounded-md border border-border px-5 py-5 sm:px-6 ${blockSurface[block.colorToken]}`}>
            <h2 className="font-serif text-2xl leading-tight font-medium">{block.name}</h2>
            <p className="mt-2 text-base leading-relaxed">{block.experience}</p>
            <p className="mt-2 text-base leading-relaxed">{block.purpose}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-4 text-base leading-relaxed">
        <p>
          {instructions.sessionMinutesMin} min por sesión · {instructions.totalHoursApprox} h en total
        </p>
        <p>{instructions.notebook}</p>
        <p>{instructions.deadline}</p>
        <p>{instructions.delivery}</p>
        <p>{instructions.support}</p>
        <p>{instructions.syncSessions}</p>
        <p>{instructions.retreat}</p>
        <p>
          <SourceLink href={itinerary.meta.sourceUrl}>Página de presentación</SourceLink>
        </p>
      </div>

      <ParchmentCard>
        <fieldset className="flex flex-col gap-4 border-0 p-0">
          <legend className="font-serif text-2xl font-medium">Nombres</legend>
          <label className="flex flex-col gap-2 text-base">
            Persona A
            <input
              value={couple.personA}
              onChange={(event) => onCouple(event, 'personA')}
              autoComplete="off"
              className="rounded-sm border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
            />
          </label>
          <label className="flex flex-col gap-2 text-base">
            Persona B
            <input
              value={couple.personB}
              onChange={(event) => onCouple(event, 'personB')}
              autoComplete="off"
              className="rounded-sm border border-border bg-surface px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
            />
          </label>
        </fieldset>
      </ParchmentCard>

      <div className="flex flex-col items-start gap-3 print:hidden">
        <Link
          to={`/encuentro/${nextNumber}`}
          className="rounded-sm border border-rose bg-rose-soft px-4 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
        >
          {started ? 'Continuar' : 'Comenzar'}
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
