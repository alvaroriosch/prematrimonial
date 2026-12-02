import { useModuleAnswers } from '../../hooks/useModuleAnswers.ts'
import { followKey, latestAnswerAt, readAnswer } from '../../lib/questionnaireForm.ts'
import type { Questionnaire as QuestionnaireModel } from '../../types/models.ts'
import { QuestionnaireMatrix } from './QuestionnaireMatrix.tsx'
import { QuestionnaireDynamic, QuestionnaireOpen } from './QuestionnairePrompts.tsx'
import { QuestionnaireScale } from './QuestionnaireScale.tsx'
import { SourceLink } from './SourceLink.tsx'
import { TextAnswer } from './TextAnswer.tsx'

type QuestionnaireProps = {
  moduleNumber: number
  questionnaire: QuestionnaireModel
}

function clock(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('es', { hour: 'numeric', minute: '2-digit' }).format(date)
}

function QuestionnaireBody({ moduleNumber, questionnaire }: QuestionnaireProps) {
  if (questionnaire.type === 'matrix-exercise') {
    return <QuestionnaireMatrix moduleNumber={moduleNumber} questionnaire={questionnaire} />
  }
  if (questionnaire.type === 'guided-dynamic') {
    return <QuestionnaireDynamic moduleNumber={moduleNumber} questionnaire={questionnaire} />
  }
  if (questionnaire.type === 'open-questionnaire' || (!questionnaire.scale && questionnaire.sections)) {
    return <QuestionnaireOpen moduleNumber={moduleNumber} questionnaire={questionnaire} />
  }
  if (questionnaire.scale) {
    return <QuestionnaireScale moduleNumber={moduleNumber} questionnaire={questionnaire} />
  }
  return null
}

export function Questionnaire({ moduleNumber, questionnaire }: QuestionnaireProps) {
  const { bundle, setQuestionnaireAnswer } = useModuleAnswers(moduleNumber)
  const titleId = `${questionnaire.id}-titulo`
  const followUp = questionnaire.followUp ?? []
  const notedAt = latestAnswerAt(bundle, moduleNumber, questionnaire.id)
  const noted = notedAt ? clock(notedAt) : null

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-5 rounded-md border border-border bg-parchment px-4 py-5 sm:px-6 sm:py-6">
      <header className="flex flex-col gap-3">
        <h3 id={titleId} className="font-serif text-2xl leading-snug font-medium">
          {questionnaire.title}
        </h3>
        {questionnaire.authorNote ? (
          <p className="text-base leading-relaxed text-text-muted">{questionnaire.authorNote}</p>
        ) : null}
        {questionnaire.attribution ? (
          <p className="text-base leading-relaxed text-text-muted">{questionnaire.attribution}</p>
        ) : null}
        <p className="whitespace-pre-wrap text-base leading-relaxed">{questionnaire.instructions}</p>
        <p>
          <SourceLink href={questionnaire.sourceUrl} />
        </p>
      </header>
      <QuestionnaireBody moduleNumber={moduleNumber} questionnaire={questionnaire} />
      {questionnaire.pasoIINote ? (
        <p className="whitespace-pre-wrap text-base leading-relaxed">{questionnaire.pasoIINote}</p>
      ) : null}
      {followUp.length > 0 ? (
        <div className="flex flex-col gap-4 border-t border-border pt-5">
          {questionnaire.who === 'couple' ? null : <p className="text-base text-marian-ink">Juntos</p>}
          {followUp.map((prompt, index) => {
            const itemKey = followKey(index)
            return (
              <TextAnswer
                key={itemKey}
                id={`${questionnaire.id}-${moduleNumber}-couple-${itemKey}`}
                label={prompt}
                value={readAnswer(bundle, moduleNumber, questionnaire.id, 'couple', itemKey)}
                onChange={(value) => setQuestionnaireAnswer(questionnaire.id, 'couple', itemKey, value)}
              />
            )
          })}
        </div>
      ) : null}
      {noted ? <p className="text-base text-text-muted">Anotado a las {noted}</p> : null}
    </section>
  )
}
