import { useModuleAnswers } from '../../hooks/useModuleAnswers.ts'
import {
  matrixEntries,
  matrixKey,
  matrixPrefix,
  respondentLabel,
  respondentsFor,
} from '../../lib/questionnaireForm.ts'
import type { ActivityWho, Questionnaire, QuestionnaireQuadrant } from '../../types/models.ts'
import { RichTextField } from '../ui/RichTextField.tsx'

type QuestionnaireMatrixProps = {
  moduleNumber: number
  questionnaire: Questionnaire
}

const buttonClass =
  'rounded-sm border border-border bg-surface px-3 py-2 text-base leading-snug outline-none focus-visible:ring-2 focus-visible:ring-marian-ink print:hidden'

function QuadrantList({
  moduleNumber,
  questionnaireId,
  respondent,
  quadrant,
}: {
  moduleNumber: number
  questionnaireId: string
  respondent: ActivityWho
  quadrant: QuestionnaireQuadrant
}) {
  const { bundle, replaceQuestionnaireAnswers } = useModuleAnswers(moduleNumber)
  const texts = matrixEntries(bundle, moduleNumber, questionnaireId, respondent)
    .filter((entry) => entry.quadrantId === quadrant.id)
    .sort((left, right) => left.index - right.index)
    .map((entry) => entry.text)

  function write(next: string[]) {
    replaceQuestionnaireAnswers(
      questionnaireId,
      respondent,
      matrixPrefix(quadrant.id),
      next.map((text, index) => ({ itemKey: matrixKey(quadrant.id, index), value: text })),
    )
  }

  return (
    <div
      className={[
        'flex flex-col gap-3 rounded-md border px-4 py-4',
        quadrant.id === 2 ? 'border-gold bg-gold-soft' : 'border-border bg-surface',
      ].join(' ')}
    >
      <h4 className="font-serif text-2xl leading-snug font-medium">
        {quadrant.id}. {quadrant.name}
      </h4>
      <p className="text-base leading-relaxed">{quadrant.label}</p>
      {texts.length === 0 ? (
        <p className="text-base leading-relaxed text-text-muted">Todavía no hay actividades en este cuadrante.</p>
      ) : null}
      {texts.map((text, index) => {
        const fieldId = `${questionnaireId}-${moduleNumber}-${respondent}-${matrixKey(quadrant.id, index)}`
        return (
          <div key={fieldId} className="flex items-start gap-2">
            <RichTextField
              className="min-w-0 flex-1"
              id={fieldId}
              label={`Actividad ${index + 1} en ${quadrant.name}`}
              labelClassName="sr-only"
              rows={2}
              value={text}
              onChange={(nextValue) => {
                const next = [...texts]
                next[index] = nextValue
                write(next)
              }}
            />
            <button
              type="button"
              className={`${buttonClass} shrink-0`}
              aria-label={`Quitar actividad ${index + 1} de ${quadrant.name}`}
              onClick={() => write(texts.filter((_, itemIndex) => itemIndex !== index))}
            >
              Quitar
            </button>
          </div>
        )
      })}
      <button
        type="button"
        className={`${buttonClass} self-start`}
        aria-label={`Añadir actividad en ${quadrant.name}`}
        onClick={() => write([...texts, ''])}
      >
        Añadir actividad
      </button>
    </div>
  )
}

export function QuestionnaireMatrix({ moduleNumber, questionnaire }: QuestionnaireMatrixProps) {
  const { bundle } = useModuleAnswers(moduleNumber)
  const quadrants = questionnaire.quadrants ?? []
  const respondents = respondentsFor(questionnaire.who)

  return (
    <div className="flex flex-col gap-10">
      {respondents.map((respondent, index) => (
        <div key={respondent} className={index > 0 ? 'border-t border-border pt-8' : undefined}>
          <p className="text-base text-marian-ink">{respondentLabel(respondent, bundle.couple)}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {quadrants.map((quadrant) => (
              <QuadrantList
                key={quadrant.id}
                moduleNumber={moduleNumber}
                questionnaireId={questionnaire.id}
                respondent={respondent}
                quadrant={quadrant}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
