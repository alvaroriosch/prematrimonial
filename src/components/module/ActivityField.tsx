import type { Activity, CoupleProfile } from '../../types/models.ts'
import { useCouple } from '../../hooks/useCouple.ts'
import { useModuleAnswers } from '../../hooks/useModuleAnswers.ts'
import { totalMediaBytes, videoFileCount } from '../../lib/mediaFiles.ts'
import { RichTextField } from '../ui/RichTextField.tsx'
import { MediaUploader } from './MediaUploader.tsx'
import { SourceLink } from './SourceLink.tsx'

type ActivityFieldProps = {
  moduleNumber: number
  activity: Activity
}

function whoLabel(who: Activity['who'], couple: CoupleProfile) {
  if (who === 'person-a') return couple.personA.trim() || 'Persona A'
  if (who === 'person-b') return couple.personB.trim() || 'Persona B'
  return 'Juntos'
}

function clock(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('es', { hour: 'numeric', minute: '2-digit' }).format(date)
}

export function ActivityField({ moduleNumber, activity }: ActivityFieldProps) {
  const { couple } = useCouple()
  const { bundle, field, setAnswer, setMedia } = useModuleAnswers(moduleNumber)
  const answer = field(activity.id)
  const value = answer?.value ?? ''
  const notedAt = answer ? clock(answer.updatedAt) : null
  const who = whoLabel(activity.who, couple)

  return (
    <div className="rounded-md border border-border bg-surface px-4 py-4">
      <p className="text-base text-marian-ink">{who}</p>
      {activity.type === 'media' ? (
        <div className="mt-2">
          <MediaUploader
            moduleNumber={moduleNumber}
            fieldId={activity.id}
            prompt={activity.prompt}
            mediaKinds={activity.mediaKinds}
            media={answer?.media ?? []}
            notebookBytes={totalMediaBytes(bundle.answers)}
            notebookVideoCount={videoFileCount(bundle.answers)}
            onChange={(media) => setMedia(activity.id, media)}
          />
        </div>
      ) : activity.type === 'checkbox' ? (
        <label className="mt-2 flex items-start gap-3 text-base leading-relaxed">
          <input
            type="checkbox"
            className="mt-1 size-4 accent-marian outline-none focus-visible:ring-2 focus-visible:ring-marian-ink"
            checked={value === 'sí'}
            onChange={(event) => setAnswer(activity.id, event.target.checked ? 'sí' : '')}
          />
          <span>{activity.prompt}</span>
        </label>
      ) : (
        <RichTextField
          className="mt-2"
          id={activity.id}
          label={activity.prompt}
          rows={activity.type === 'phrase_completion' ? 3 : 5}
          value={value}
          onChange={(next) => setAnswer(activity.id, next)}
        />
      )}
      {activity.externalUrl ? (
        <p className="mt-3">
          <SourceLink href={activity.externalUrl}>Abrir el enlace</SourceLink>
        </p>
      ) : null}
      {notedAt ? <p className="mt-3 text-base text-text-muted">Anotado a las {notedAt}</p> : null}
    </div>
  )
}
