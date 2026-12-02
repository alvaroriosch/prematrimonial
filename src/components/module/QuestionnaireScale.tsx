import { useModuleAnswers } from '../../hooks/useModuleAnswers.ts'
import {
  groupTally,
  leadingScaleIds,
  readAnswer,
  respondentLabel,
  respondentsFor,
  scaleGroups,
  scaleOptions,
  tallyKind,
  tallyLabel,
} from '../../lib/questionnaireForm.ts'
import type { Questionnaire } from '../../types/models.ts'
import { ScaleChoices } from './ScaleChoices.tsx'

type QuestionnaireScaleProps = {
  moduleNumber: number
  questionnaire: Questionnaire
}

export function QuestionnaireScale({ moduleNumber, questionnaire }: QuestionnaireScaleProps) {
  const scale = questionnaire.scale
  const { bundle, setQuestionnaireAnswer } = useModuleAnswers(moduleNumber)
  if (!scale) return null

  const options = scaleOptions(scale)
  const compact = scale.type === 'likert'
  const kind = tallyKind(scale)
  const groups = scaleGroups(questionnaire).filter((group) => group.items.length > 0)
  const respondents = respondentsFor(questionnaire.who)

  return (
    <div className="flex flex-col gap-10">
      {respondents.map((respondent, index) => {
        const rows = groups.map((group) => {
          const values = group.items.map((item) =>
            readAnswer(bundle, moduleNumber, questionnaire.id, respondent, group.answerKey(item.n)),
          )
          return { group, tally: groupTally(values, kind) }
        })
        const leading = leadingScaleIds(
          rows
            .filter((row) => row.group.trackTop)
            .map((row) => ({
              id: row.group.key,
              sum: row.tally.sum,
              complete: row.tally.total > 0 && row.tally.answered === row.tally.total,
            })),
        )
        const highlighted = rows.filter((row) => leading.has(row.group.key))

        return (
          <div key={respondent} className={index > 0 ? 'border-t border-border pt-8' : undefined}>
            <p className="text-base text-marian-ink">{respondentLabel(respondent, bundle.couple)}</p>
            {compact ? (
              <p className="mt-2 text-base leading-relaxed text-text-muted">
                {options.map((option) => `${option.value} ${option.label}`).join(' · ')}
              </p>
            ) : null}
            <div className="mt-4 flex flex-col gap-8">
              {rows.map(({ group, tally }) => {
                const score = tallyLabel(kind, tally)
                const marked = leading.has(group.key)
                return (
                  <div
                    key={group.key}
                    className={marked ? 'rounded-md border border-gold px-4 py-4' : undefined}
                  >
                    {group.title ? (
                      <h4 className="font-serif text-2xl leading-snug font-medium">{group.title}</h4>
                    ) : null}
                    {group.before ? (
                      <p className={`whitespace-pre-wrap text-base leading-relaxed ${group.title ? 'mt-2' : ''}`}>
                        {group.before}
                      </p>
                    ) : null}
                    <div className="mt-4 flex flex-col gap-3">
                      {group.items.map((item) => {
                        const itemKey = group.answerKey(item.n)
                        return (
                          <ScaleChoices
                            key={itemKey}
                            name={`${questionnaire.id}-${moduleNumber}-${respondent}-${itemKey}`}
                            number={item.n}
                            text={item.text}
                            options={options}
                            compact={compact}
                            value={readAnswer(bundle, moduleNumber, questionnaire.id, respondent, itemKey)}
                            onChange={(value) =>
                              setQuestionnaireAnswer(questionnaire.id, respondent, itemKey, value)
                            }
                          />
                        )
                      })}
                    </div>
                    {score ? <p className="mt-3 text-base text-marian-ink">{score}</p> : null}
                    {group.after ? (
                      <p className="mt-2 whitespace-pre-wrap text-base leading-relaxed">{group.after}</p>
                    ) : null}
                  </div>
                )
              })}
            </div>
            {highlighted.length > 0 ? (
              <p className="mt-4 text-base leading-relaxed">
                Las sumas más altas son{' '}
                {highlighted
                  .flatMap((row) => (row.group.title ? [`${row.group.title}: ${row.tally.sum}`] : []))
                  .join(' · ')}
                .
              </p>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
